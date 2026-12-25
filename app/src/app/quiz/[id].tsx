// The questions after a story: hear the question, read it (tap words for meanings), pick the answer, see why.
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Sentence } from '@/components/sentence';
import { Ar, Button, Card, T } from '@/components/ui';
import { WordSheet, type WordContext } from '@/components/word-sheet';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { mediaUri } from '@/lib/content';
import { saveQuizScore } from '@/lib/store';
import type { Story } from '@/lib/types';
import { useStory } from '@/lib/use-content';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { story, error, retry } = useStory(Number(id));
  const c = useTheme();
  if (!story) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: Spacing.lg }}>
        {error ? (<><T style={{ textAlign: 'center' }}>{error}</T><Button label="Try again" onPress={retry} /></>) : <ActivityIndicator color={c.brand} size="large" />}
      </View>
    );
  }
  if (!story.questions.length) return <View style={{ padding: Spacing.xl }}><T>This story has no questions yet.</T></View>;
  return <Quiz story={story} />;
}

/** The same order every time for one question, but not always with the right answer first. */
function order(n: number, seed: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  let x = seed * 9301 + 49297;
  for (let i = n - 1; i > 0; i--) { x = (x * 9301 + 49297) % 233280; const j = Math.floor((x / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function Quiz({ story }: { story: Story }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [word, setWord] = useState<WordContext | null>(null);
  const question = story.questions[q];
  const opts = useMemo(() => order(question.options.length, story.id * 31 + q), [question, story.id, q]);

  // all question clips of a story are in one file; play just this question's part
  const clip = useMemo(() => (question.clip ? { uri: mediaUri(question.clip) } : null), [question.clip]);
  const player = useAudioPlayer(clip, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);
  const playing = useRef(false);
  const reqToken = useRef(0);
  const hear = async () => {
    if (!question.clip) return;
    const token = ++reqToken.current;
    playing.current = false;
    player.pause();
    try { await player.seekTo(question.from); } catch { /* plays from where it is */ }
    if (token !== reqToken.current) return;
    playing.current = true;
    player.play();
  };
  useEffect(() => {
    if (playing.current && status.playing && status.currentTime >= question.to) { player.pause(); playing.current = false; }
  }, [status.currentTime, status.playing, question.to, player]);
  // read each question out as it comes up
  useEffect(() => { if (status.isLoaded && !done) void hear(); }, [q, status.isLoaded]); // eslint-disable-line react-hooks/exhaustive-deps
  // stop audio if the learner leaves the quiz mid-clip
  useEffect(() => () => { reqToken.current++; playing.current = false; player.pause(); }, [player]);

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const right = i === question.answer;
    if (right) setScore((n) => n + 1);
    if (Platform.OS !== 'web') void Haptics.notificationAsync(right ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
  };
  const next = () => {
    reqToken.current++;
    playing.current = false;
    player.pause();
    if (q + 1 < story.questions.length) { setQ(q + 1); setPicked(null); return; }
    saveQuizScore(story.id, score, story.questions.length);
    setDone(true);
  };

  if (done) {
    const all = score === story.questions.length;
    return (
      <View style={{ flex: 1, padding: Spacing.xl, paddingBottom: Math.max(insets.bottom, Spacing.xl), alignItems: 'center', justifyContent: 'center', gap: Spacing.lg, backgroundColor: c.background }}>
        <Ionicons name={all ? 'trophy' : 'ribbon'} size={68} color={c.accent} />
        <T kind="title" style={{ textAlign: 'center' }}>{score} of {story.questions.length}</T>
        <Ar size={26} style={{ textAlign: 'center', color: c.brand }}>{all ? 'مَا شَاءَ اللّٰهُ! أَحْسَنْتَ' : 'أَحْسَنْتَ، حَاوِلْ مَرَّةً أُخْرَى'}</Ar>
        <T kind="muted" style={{ textAlign: 'center' }}>{all ? 'Mā shāʾ Allāh, every answer right!' : 'Well done. Read the story again and try once more.'}</T>
        {story.sayIt ? <Card style={{ alignSelf: 'stretch', gap: 4 }}><T kind="label">Say it yourself</T><T>{story.sayIt}</T></Card> : null}
        <View style={{ flexDirection: 'row', gap: Spacing.md }}>
          <Button kind="ghost" label="Try again" onPress={() => { setQ(0); setPicked(null); setScore(0); setDone(false); }} />
          <Button label="Back to story" onPress={() => router.back()} />
        </View>
      </View>
    );
  }

  const right = picked !== null && picked === question.answer;
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Math.max(insets.bottom, Spacing.xl) + Spacing.lg, gap: Spacing.lg, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {story.questions.map((_, i) => (
            <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < q || (i === q && picked !== null) ? c.brand : c.line }} />
          ))}
        </View>
        <T kind="label">Question {q + 1} of {story.questions.length}</T>
        <Card style={{ gap: Spacing.md }}>
          <Sentence words={question.words} size={30} onWord={(i) => setWord({ word: question.words[i], line: { ar: question.ar, en: '' }, story: story.id })} />
          {question.clip ? (
            <Button kind="soft" label="Hear the question" icon={<Ionicons name="volume-high" size={18} color={c.brand} />} onPress={() => void hear()} style={{ alignSelf: 'flex-start' }} />
          ) : null}
        </Card>
        <View style={{ gap: Spacing.sm }}>
          {opts.map((i, idx) => {
            const isAnswer = i === question.answer;
            const show = picked !== null;
            const bg = show && isAnswer ? c.good : show && i === picked ? c.bad : c.card;
            const fg = show && (isAnswer || i === picked) ? '#fff' : c.text;
            const badgeBg = show && (isAnswer || i === picked) ? 'rgba(255,255,255,0.22)' : c.cardAlt;
            return (
              <Pressable key={i} accessibilityRole="button" onPress={() => choose(i)} disabled={picked !== null}
                style={({ pressed }) => [{ minHeight: 62, borderRadius: Radius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, backgroundColor: bg,
                  borderWidth: 1, borderColor: show && (isAnswer || i === picked) ? bg : c.line, flexDirection: 'row', alignItems: 'center', gap: Spacing.md }, pressed && { opacity: 0.85 }]}>
                <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: badgeBg, alignItems: 'center', justifyContent: 'center' }}>
                  {show && isAnswer
                    ? <Ionicons name="checkmark" size={18} color="#fff" />
                    : show && i === picked
                      ? <Ionicons name="close" size={18} color="#fff" />
                      : <Text style={{ fontFamily: Fonts.uiBold, fontSize: 13, color: c.brand }}>{LETTERS[idx] ?? ''}</Text>}
                </View>
                <Ar size={24} color={fg} style={{ flex: 1 }}>{question.options[i]}</Ar>
              </Pressable>
            );
          })}
        </View>
        {picked !== null ? (
          <Card style={{ gap: Spacing.sm, borderWidth: 1.5, borderColor: right ? c.good : c.bad }}>
            <Text style={{ fontFamily: Fonts.uiBold, fontSize: 17, color: right ? c.good : c.bad }}>{right ? 'Right!' : 'Not quite.'}</Text>
            {question.explain ? <T>{question.explain}</T> : null}
            <Button label={q + 1 < story.questions.length ? 'Next question' : 'See my score'} onPress={next} style={{ marginTop: Spacing.xs }} />
          </Card>
        ) : null}
      </ScrollView>
      <WordSheet ctx={word} onClose={() => setWord(null)} />
    </View>
  );
}
