// Plays a story's recording sentence by sentence. It can repeat each sentence, wait after it so the learner can
// say it aloud, or stop after it; it knows which sentence (and roughly which word) is being read.
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { mediaUri } from './content';
import { getState, markPractised, type Settings } from './store';
import type { Story } from './types';

type Mode = 'idle' | 'whole' | 'one';
type Phase = 'ar' | 'ur';

export function lineIndexAt(story: Story, t: number): number {
  let k = 0;
  story.lines.forEach((l, i) => { if (t + 0.15 >= l.t) k = i; });
  return k;
}

const settings = (): Settings => getState().settings;
const repTimes = () => (settings().rep === 0 ? Infinity : Math.max(1, settings().rep));

function hasUrduVoice(story: Story | null): boolean {
  return !!(story?.audioUr && Array.isArray(story.urTimes) && story.urTimes.length === story.lines.length);
}

/** true when the player must stop at each sentence's end (to repeat it, play Urdu voice, wait or stop) */
const stepping = (story: Story | null) =>
  repTimes() !== 1 || settings().after !== 'go' || (settings().urVoice && hasUrduVoice(story));

export function useStoryPlayer(story: Story | null) {
  const source = useMemo(() => (story ? { uri: mediaUri(story.audio) } : null), [story]);
  const urSource = useMemo(() => (story?.audioUr ? { uri: mediaUri(story.audioUr) } : null), [story]);
  const player = useAudioPlayer(source, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);
  const urPlayer = useAudioPlayer(urSource, { updateInterval: 100 });
  const urStatus = useAudioPlayerStatus(urPlayer);
  const [current, setCurrent] = useState(-1);
  const [busy, setBusy] = useState(false); // a sentence is playing or the learner's turn to repeat it is running
  const [turn, setTurn] = useState(false); // the pause after a sentence, for the learner to say it
  const [urPlaying, setUrPlaying] = useState(false);
  const run = useRef<{ mode: Mode; phase: Phase; k: number; left: number; urEnd: number; timer: ReturnType<typeof setTimeout> | null; token: number }>(
    { mode: 'idle', phase: 'ar', k: 0, left: 1, urEnd: Infinity, timer: null, token: 0 },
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

  const urLineEnd = useCallback((k: number) => {
    const times = story?.urTimes;
    if (!times || k + 1 >= times.length) return urPlayer.duration > 0 ? urPlayer.duration - 0.05 : Infinity;
    return times[k + 1] - 0.1;
  }, [story, urPlayer]);

  const clearTimer = () => {
    const r = run.current;
    if (r.timer) clearTimeout(r.timer);
    r.timer = null;
    setTurn(false);
  };

  const stop = useCallback(() => {
    clearTimer();
    run.current.mode = 'idle';
    run.current.phase = 'ar';
    run.current.token++;
    player.pause();
    urPlayer.pause();
    setUrPlaying(false);
    setBusy(false);
  }, [player, urPlayer]);

  const startLine = useCallback(async (k: number, mode: Mode, left: number) => {
    if (!story) return;
    const r = run.current;
    clearTimer();
    urPlayer.pause();
    setUrPlaying(false);
    const token = ++r.token;
    r.mode = mode; r.phase = 'ar'; r.k = k; r.left = left;
    setCurrent(k); setBusy(true);
    nextK.current = k;
    player.setPlaybackRate(settings().slow ? 0.75 : 1);
    try { await player.seekTo(Math.max(0, story.lines[k].t - 0.05)); } catch { /* not loaded yet: plays from where it is */ }
    if (token !== r.token) return; // stopped or replaced while seeking
    player.play();
    markPractised();
  }, [story, player, urPlayer]);

  const startUrdu = useCallback(async (k: number, token: number) => {
    if (!story || !hasUrduVoice(story)) return false;
    const r = run.current;
    const times = story.urTimes!;
    r.phase = 'ur';
    r.urEnd = urLineEnd(k);
    setUrPlaying(true);
    try { await urPlayer.seekTo(Math.max(0, times[k])); } catch { /* plays from start if seek fails */ }
    if (token !== r.token) { setUrPlaying(false); return true; }
    urPlayer.play();
    return true;
  }, [story, urPlayer, urLineEnd]);

  const afterLine = useCallback((k: number, sayTime: number) => {
    const r = run.current;
    if (!story || r.mode === 'idle') return;
    const s = settings();
    if (r.mode === 'one' || k + 1 >= story.lines.length) {
      r.mode = 'idle'; r.phase = 'ar'; setBusy(false); setUrPlaying(false);
      nextK.current = k + 1 >= story.lines.length ? 0 : k + 1;
      return;
    }
    if (s.after === 'stop') {
      r.mode = 'idle'; r.phase = 'ar'; setBusy(false); setUrPlaying(false);
      nextK.current = k + 1; setCurrent(k + 1);
      return;
    }
    const token = r.token;
    setTurn(s.after === 'gap' && sayTime > 0);
    r.timer = setTimeout(() => {
      r.timer = null; setTurn(false);
      if (token === r.token) void startLine(k + 1, 'whole', repTimes());
    }, (sayTime || 0.25) * 1000);
  }, [story, startLine]);

  /** Play the story from sentence k (with the repeat settings). */
  const playFrom = useCallback((k: number) => {
    if (!story) return;
    const kk = Math.max(0, Math.min(story.lines.length - 1, k));
    void startLine(kk, 'whole', stepping(story) ? repTimes() : 1);
  }, [story, startLine]);

  /** Play only sentence k (repeated if the learner chose that). */
  const playOne = useCallback((k: number) => {
    void startLine(k, 'one', repTimes());
  }, [startLine]);

  /** Update the repeat count without restarting the current sentence. */
  const updateRepeat = useCallback((rep: number) => {
    const r = run.current;
    if (r.mode === 'idle') return;
    r.left = rep === 0 ? Infinity : Math.max(1, rep);
  }, []);

  const lineDone = useCallback(() => {
    const r = run.current;
    if (!story || r.mode === 'idle') return;
    player.pause();
    const k = r.k, left = r.left - 1, s = settings();
    const rate = s.slow ? 0.75 : 1;
    const end = lineEnd(k);
    const span = Number.isFinite(end) ? Math.max(0.5, end - story.lines[k].t) : 3;
    const sayTime = s.after === 'gap' ? span / rate + 0.8 : 0;
    const wait = (sec: number, then: () => void, showTurn: boolean) => {
      setTurn(showTurn);
      const token = r.token;
      r.timer = setTimeout(() => { r.timer = null; setTurn(false); if (token === r.token) then(); }, sec * 1000);
    };
    if (left > 0) {
      wait(sayTime || 0.6, () => void startLine(k, r.mode, left), s.after === 'gap');
      return;
    }
    if (s.urVoice && hasUrduVoice(story)) {
      const token = r.token;
      wait(sayTime || 0.3, () => {
        void startUrdu(k, token).then((started) => {
          if (!started && token === r.token) afterLine(k, 0);
        });
      }, s.after === 'gap');
      return;
    }
    afterLine(k, sayTime);
  }, [story, player, lineEnd, startLine, startUrdu, afterLine]);

  // follow the Arabic recording
  useEffect(() => {
    if (!story) return;
    const r = run.current;
    if (r.mode === 'idle' || r.phase !== 'ar') return;
    const t = status.currentTime;
    const shouldStep = stepping(story) || r.mode === 'one';
    if (status.playing) {
      if (shouldStep) {
        if (t >= lineEnd(r.k)) lineDone();
      } else {
        const k = lineIndexAt(story, t);
        if (k !== r.k) { r.k = k; setCurrent(k); nextK.current = k; }
      }
    }
    if (status.didJustFinish) {
      if (shouldStep) lineDone();
      else { r.mode = 'idle'; setBusy(false); nextK.current = 0; }
    }
  }, [status.currentTime, status.playing, status.didJustFinish, story, lineEnd, lineDone]);

  // follow the Urdu voice recording when enabled
  useEffect(() => {
    if (!story) return;
    const r = run.current;
    if (r.mode === 'idle' || r.phase !== 'ur') return;
    const stopAt = urLineEnd(r.k);
    if ((urStatus.playing && urStatus.currentTime >= stopAt) || urStatus.didJustFinish) {
      urPlayer.pause();
      setUrPlaying(false);
      r.phase = 'ar';
      afterLine(r.k, 0);
    }
  }, [urStatus.currentTime, urStatus.playing, urStatus.didJustFinish, story, urLineEnd, urPlayer, afterLine]);

  useEffect(() => () => {
    const r = run.current;
    if (r.timer) clearTimeout(r.timer);
    r.token++;
    player.pause();
    urPlayer.pause();
  }, [player, urPlayer]);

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
  if (story && busy && !turn && !urPlaying && current >= 0 && status.playing) {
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
    current, word, busy, turn, urPlaying, hasUrdu: hasUrduVoice(story),
    loaded: status.isLoaded, duration: status.duration, time: status.currentTime,
    playFrom, playOne, updateRepeat, toggle, stop, step, setCurrent,
    applyRate: () => player.setPlaybackRate(settings().slow ? 0.75 : 1),
  };
}
