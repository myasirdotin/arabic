// Plays a story's recording sentence by sentence. It can repeat each sentence, wait after it so the learner can
// say it aloud, or stop after it; it knows which sentence (and roughly which word) is being read.
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { mediaUri } from './content';
import { getState, markPractised, type Settings } from './store';
import type { Story } from './types';

type Mode = 'idle' | 'whole' | 'one';

export function lineIndexAt(story: Story, t: number): number {
  let k = 0;
  story.lines.forEach((l, i) => { if (t + 0.15 >= l.t) k = i; });
  return k;
}

const settings = (): Settings => getState().settings;
const repTimes = () => (settings().rep === 0 ? Infinity : Math.max(1, settings().rep));
/** true when the player must stop at each sentence's end (to repeat it, wait or stop) */
const looping = () => repTimes() !== 1 || settings().after !== 'go';

export function useStoryPlayer(story: Story | null) {
  const source = useMemo(() => (story ? { uri: mediaUri(story.audio) } : null), [story]);
  const player = useAudioPlayer(source, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);
  const [current, setCurrent] = useState(-1);
  const [busy, setBusy] = useState(false); // a sentence is playing or the learner's turn to repeat it is running
  const [turn, setTurn] = useState(false); // the pause after a sentence, for the learner to say it
  const run = useRef<{ mode: Mode; k: number; left: number; stopAt: number; timer: ReturnType<typeof setTimeout> | null; token: number }>(
    { mode: 'idle', k: 0, left: 1, stopAt: Infinity, timer: null, token: 0 },
  );
  const nextK = useRef(0);

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers', shouldPlayInBackground: false }).catch(() => {});
  }, []);


  const lineEnd = useCallback((k: number) => {
    if (!story) return Infinity;
    const next = story.lines[k + 1];
    if (next) return next.t - 0.12;
    return player.duration > 0 ? player.duration - 0.05 : Infinity;
  }, [story, player]);

  const clearTimer = () => {
    const r = run.current;
    if (r.timer) clearTimeout(r.timer);
    r.timer = null;
    setTurn(false);
  };

  const stop = useCallback(() => {
    clearTimer();
    run.current.mode = 'idle';
    run.current.token++;
    player.pause();
    setBusy(false);
  }, [player]);

  const startLine = useCallback(async (k: number, mode: Mode, left: number) => {
    if (!story) return;
    const r = run.current;
    clearTimer();
    const token = ++r.token;
    r.mode = mode; r.k = k; r.left = left; r.stopAt = lineEnd(k);
    setCurrent(k); setBusy(true);
    nextK.current = k;
    player.setPlaybackRate(settings().slow ? 0.75 : 1);
    try { await player.seekTo(Math.max(0, story.lines[k].t - 0.05)); } catch { /* not loaded yet: plays from where it is */ }
    if (token !== r.token) return; // stopped or replaced while seeking
    player.play();
    markPractised();
  }, [story, player, lineEnd]);

  /** Play the story from sentence k (with the repeat settings). */
  const playFrom = useCallback((k: number) => {
    if (!story) return;
    const kk = Math.max(0, Math.min(story.lines.length - 1, k));
    void startLine(kk, 'whole', looping() ? repTimes() : 1);
  }, [story, startLine]);

  /** Play only sentence k (repeated if the learner chose that). */
  const playOne = useCallback((k: number) => {
    void startLine(k, 'one', repTimes());
  }, [startLine]);

  const lineDone = useCallback(() => {
    const r = run.current;
    if (!story || r.mode === 'idle') return;
    player.pause();
    const k = r.k, left = r.left - 1, s = settings();
    const rate = s.slow ? 0.75 : 1;
    const sayTime = s.after === 'gap' ? (lineEnd(k) - story.lines[k].t) / rate + 0.8 : 0;
    const wait = (sec: number, then: () => void) => {
      setTurn(s.after === 'gap');
      const token = r.token;
      r.timer = setTimeout(() => { r.timer = null; setTurn(false); if (token === r.token) then(); }, sec * 1000);
    };
    if (left > 0) { wait(sayTime || 0.6, () => void startLine(k, r.mode, left)); return; }
    if (r.mode === 'one' || k + 1 >= story.lines.length) {
      r.mode = 'idle'; setBusy(false);
      nextK.current = k + 1 >= story.lines.length ? 0 : k + 1;
      return;
    }
    if (s.after === 'stop') { r.mode = 'idle'; setBusy(false); nextK.current = k + 1; setCurrent(k + 1); return; }
    wait(sayTime || 0.25, () => void startLine(k + 1, 'whole', repTimes()));
  }, [story, player, lineEnd, startLine]);

  // follow the recording
  useEffect(() => {
    if (!story) return;
    const r = run.current;
    const t = status.currentTime;
    if (r.mode === 'idle') return;
    if (status.playing) {
      if (looping() || r.mode === 'one') {
        if (t >= r.stopAt) lineDone();
      } else {
        const k = lineIndexAt(story, t);
        if (k !== r.k) { r.k = k; setCurrent(k); nextK.current = k; }
      }
    }
    if (status.didJustFinish) {
      if (looping() || r.mode === 'one') lineDone();
      else { r.mode = 'idle'; setBusy(false); nextK.current = 0; }
    }
  }, [status.currentTime, status.playing, status.didJustFinish, story, lineDone]);

  useEffect(() => () => { const r = run.current; if (r.timer) clearTimeout(r.timer); r.token++; }, []);

  const toggle = useCallback(() => {
    if (busy) { stop(); return; }
    playFrom(nextK.current);
  }, [busy, stop, playFrom]);

  const step = useCallback((d: number) => {
    if (!story) return;
    const from = current < 0 ? 0 : current;
    playFrom(Math.max(0, Math.min(story.lines.length - 1, from + d)));
  }, [story, current, playFrom]);

  // roughly which word is being said: the sentence's time shared out by the length of each word
  let word = -1;
  if (story && busy && !turn && current >= 0 && status.playing) {
    const line = story.lines[current];
    const end = lineEnd(current);
    const span = (Number.isFinite(end) ? end : line.t + 4) - line.t;
    const frac = Math.max(0, Math.min(0.999, (status.currentTime - line.t) / span));
    const lens = line.words.map((w) => w.key.replace(/[ً-ْٰ]/g, '').length + 1);
    const total = lens.reduce((a, b) => a + b, 0);
    let acc = 0;
    word = lens.findIndex((n) => { acc += n; return acc / total > frac; });
  }

  return {
    current, word, busy, turn, loaded: status.isLoaded, duration: status.duration, time: status.currentTime,
    playFrom, playOne, toggle, stop, step, setCurrent,
    applyRate: () => player.setPlaybackRate(settings().slow ? 0.75 : 1),
  };
}
