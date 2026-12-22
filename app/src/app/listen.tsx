// Native Listening practice: play recorded dialogues line by line, toggle transcripts, and answer comprehension questions.
import { Ionicons } from '@expo/vector-icons';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { QuizBlock } from '@/components/rich-text';
import { Ar, Button, Card, Chip, T } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { mediaUri } from '@/lib/content';
import { PRACTICE_DATA } from '@/lib/course';
import { markPractised } from '@/lib/store';
import type { ListenClip, QuizQuestion } from '@/lib/types';

export default function ListenScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<ListenClip | null>(null);
  const [showText, setShowText] = useState(false);
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const playerRef = useRef<AudioPlayer | null>(null);

  useEffect(() => () => { playerRef.current?.remove(); playerRef.current = null; }, []);

  const stop = () => {
    playerRef.current?.remove();
    playerRef.current = null;
    setPlayingIdx(null);
  };

  const playFile = (path: string, idx: number | null) => {
    stop();
    const p = createAudioPlayer({ uri: mediaUri(path) });
    playerRef.current = p;
    setPlayingIdx(idx);
    p.play();
    markPractised();
  };

  const playQuestionClip = (q: QuizQuestion) => {
    if (!q.clip) return;
    stop();
    const p = createAudioPlayer({ uri: mediaUri(q.clip) });
    playerRef.current = p;
    if (q.from != null) void p.seekTo(q.from).catch(() => {});
    p.play();
  };

  if (selected) {
    return (
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Math.max(insets.bottom, Spacing.xl), gap: Spacing.md, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
        <Button kind="ghost" label="← All conversations" onPress={() => { stop(); setSelected(null); setShowText(false); }} style={{ alignSelf: 'flex-start' }} />
        <Card style={{ gap: Spacing.xs, backgroundColor: c.brandSoft, borderColor: c.line, borderWidth: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
            <T kind="h2" style={{ flex: 1 }}>{selected.title}</T>
            <Chip label={selected.level} />
          </View>
          <T kind="muted">{selected.desc}</T>
        </Card>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <T kind="label">Dialogue lines ({selected.lines.length})</T>
          <Button kind="soft" label={showText ? 'Hide text' : 'Show text'} onPress={() => setShowText((s) => !s)} style={{ minHeight: 38, paddingHorizontal: Spacing.md }} />
        </View>

        <View style={{ gap: Spacing.sm }}>
          {selected.lines.map((line, i) => {
            const on = playingIdx === i;
            return (
              <Card key={i} onPress={() => playFile(line.audio, i)} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderWidth: 1, borderColor: on ? c.brand : c.line, backgroundColor: on ? c.brandSoft : c.card }}>
                <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={on ? 'volume-high' : 'play'} size={20} color={c.onBrand} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <T kind="label">{line.who} · Line {i + 1}</T>
                  {showText ? (
                    <>
                      <Ar size={22}>{line.ar}</Ar>
                      <T kind="muted">{line.en}</T>
                    </>
                  ) : (
                    <T kind="muted">Tap to listen — keep text hidden first</T>
                  )}
                </View>
              </Card>
            );
          })}
        </View>

        {selected.questions.length ? (
          <View style={{ gap: Spacing.sm, marginTop: Spacing.sm }}>
            <QuizBlock title="Comprehension questions" questions={selected.questions} playClip={playQuestionClip} onComplete={() => markPractised()} />
          </View>
        ) : null}
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Math.max(insets.bottom, Spacing.xl), gap: Spacing.md, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
      <T kind="muted">Short conversations in clear standard Arabic. Listen with the text hidden first, then answer the questions.</T>
      {PRACTICE_DATA.listen.map((clip) => (
        <Card key={clip.id} onPress={() => setSelected(clip)} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
          <View style={{ width: 46, height: 46, borderRadius: Radius.md, backgroundColor: c.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="headset" size={22} color={c.brand} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
              <T kind="h2" style={{ fontSize: 17, flex: 1 }}>{clip.id}. {clip.title}</T>
              <Chip label={clip.level} />
            </View>
            <T kind="muted" style={{ fontSize: 13 }}>{clip.lines.length} lines · {clip.questions.length} questions</T>
          </View>
          <Ionicons name="chevron-forward" size={20} color={c.textSecondary} />
        </Card>
      ))}
    </ScrollView>
  );
}
