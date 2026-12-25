// A story: read it sentence by sentence while the narrator reads it, tap any word for its meaning, repeat
// sentences, record yourself, then answer the questions. "Read" shows the whole story; "Focus" shows one
// sentence at a time, large.
import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View, type LayoutChangeEvent, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RecordCompare } from '@/components/record-compare';
import { ScenePicture } from '@/components/scene-picture';
import { Sentence } from '@/components/sentence';
import { StorySettings } from '@/components/story-settings';
import { Ar, Button, Card, Segments, T, Ur } from '@/components/ui';
import { WordSheet, type WordContext } from '@/components/word-sheet';
import { Fonts, MaxContentWidth, Radius, Spacing, shadow } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { setSettings, useStore } from '@/lib/store';
import type { Scene, Story } from '@/lib/types';
import { useStory } from '@/lib/use-content';
import { useStoryPlayer } from '@/lib/use-story-player';

const REPS = [1, 2, 3, 0];

/** The picture that belongs with sentence k: the last one that starts at or before it. */
function sceneFor(story: Story, k: number): Scene | null {
  let s: Scene | null = null;
  for (const sc of story.scenes) if (sc.fromLine <= k) s = sc;
  return s ?? story.scenes[0] ?? null;
}

export default function StoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const storyId = Number(id);
  const { story, error, retry } = useStory(storyId);
  const c = useTheme();

  if (!story) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: Spacing.lg, backgroundColor: c.background }}>
        <Stack.Screen options={{ title: '' }} />
        {error ? (<><T style={{ textAlign: 'center' }}>{error}</T><Button label="Try again" onPress={retry} /></>) : <ActivityIndicator color={c.brand} size="large" />}
      </View>
    );
  }
  return <StoryView story={story} />;
}

function StoryView({ story }: { story: Story }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const s = useStore((x) => x.settings);
  const p = useStoryPlayer(story);
  const [mode, setMode] = useState<'read' | 'focus'>('read');
  const [sheet, setSheet] = useState(false);
  const [mic, setMic] = useState(false);
  const [word, setWord] = useState<WordContext | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const ys = useRef<number[]>([]);
  const view = useRef({ y: 0, h: 0 });
  const userScrolled = useRef(0);

  const k = Math.max(0, p.current);
  const line = story.lines[k];

  // keep the sentence being read on screen, unless the learner has just scrolled away themselves
  const { current: cur, busy } = p;
  useEffect(() => {
    if (mode !== 'read' || !busy || cur < 0) return;
    if (Date.now() - userScrolled.current < 4000) return;
    const y = ys.current[cur];
    if (y == null) return;
    const { y: top, h } = view.current;
    if (y < top + 60 || y > top + h * 0.6) scroll.current?.scrollTo({ y: Math.max(0, y - h * 0.25), animated: true });
  }, [cur, busy, mode]);

  const openWord = (lineIdx: number, i: number) => {
    const l = story.lines[lineIdx];
    p.stop();
    p.setCurrent(lineIdx);
    setWord({ word: l.words[i], line: { ar: l.ar, en: l.en }, story: story.id });
  };

  const cycleRep = () => {
    const at = REPS.indexOf(s.rep);
    const nextRep = REPS[(at + 1) % REPS.length];
    setSettings({ rep: nextRep });
    p.updateRepeat(nextRep);
  };

  const sceneStarts = new Map(story.scenes.map((sc) => [sc.fromLine, sc]));
  const progressPct = `${Math.round(((k + 1) / Math.max(1, story.lines.length)) * 100)}%` as const;
  const barH = 114 + insets.bottom + (mic ? 90 : 0);

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Stack.Screen options={{ title: story.title, headerStyle: { backgroundColor: c.background }, headerTintColor: c.brand, headerTitleStyle: { fontFamily: Fonts.uiBold, color: c.text } }} />

      {mode === 'read' ? (
        <ScrollView
          ref={scroll}
          onScroll={(e) => { view.current = { y: e.nativeEvent.contentOffset.y, h: e.nativeEvent.layoutMeasurement.height }; }}
          onScrollBeginDrag={() => { userScrolled.current = Date.now(); }}
          scrollEventThrottle={64}
          onLayout={(e) => { view.current.h = e.nativeEvent.layout.height; }}
          contentContainerStyle={{ padding: Spacing.lg, paddingBottom: barH + Spacing.xl, gap: Spacing.md, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
          <View style={{ gap: 4, marginBottom: Spacing.sm }}>
            <Ar size={30} style={{ textAlign: 'center', color: c.brand }}>{story.titleAr}</Ar>
            {story.intro ? <T kind="muted" style={{ textAlign: 'center' }}>{story.intro}</T> : null}
            <View style={{ marginTop: Spacing.sm }}>
              <Segments value={mode} onChange={setMode} options={[{ value: 'read', label: 'Read' }, { value: 'focus', label: 'Focus' }]} />
            </View>
          </View>
          {story.lines.map((l, i) => {
            const on = i === p.current;
            const sc = sceneStarts.get(i);
            return (
              <View key={i} onLayout={(e: LayoutChangeEvent) => { ys.current[i] = e.nativeEvent.layout.y; }} style={{ gap: Spacing.md }}>
                {sc ? <ScenePicture scene={sc} /> : null}
                <Pressable
                  onPress={() => p.playFrom(i)}
                  accessibilityHint="Plays from this sentence"
                  style={{ backgroundColor: on ? c.brandSoft : c.card, borderRadius: Radius.md, padding: Spacing.lg, gap: 6,
                    borderWidth: 1, borderColor: on ? c.brand : c.line }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
                    <Text style={{ fontFamily: Fonts.uiBold, fontSize: 12, color: c.textSecondary }}>{i + 1}</Text>
                    <View style={{ flex: 1 }} />
                    {on && p.urPlaying ? <Text style={{ fontFamily: Fonts.uiBold, fontSize: 12, color: c.brand }}>Urdu meaning</Text> : null}
                    {on && p.turn ? <Text style={{ fontFamily: Fonts.uiBold, fontSize: 12, color: c.accent }}>Your turn — say it</Text> : null}
                    <Ionicons name={on && p.busy ? 'volume-high' : 'play-circle-outline'} size={20} color={c.brand} />
                  </View>
                  <Sentence words={l.words} size={26} activeWord={on ? p.word : -1} onWord={(w) => openWord(i, w)} />
                  {s.showEn ? <T kind="muted">{l.en}</T> : null}
                  {s.showUr && l.ur ? <Ur style={on && p.urPlaying ? { color: c.brand } : undefined}>{l.ur}</Ur> : null}
                </Pressable>
              </View>
            );
          })}
          <StoryEnd story={story} />
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: barH + Spacing.xl, gap: Spacing.lg, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center', flexGrow: 1 }}>
          <Segments value={mode} onChange={setMode} options={[{ value: 'read', label: 'Read' }, { value: 'focus', label: 'Focus' }]} />
          {(() => { const sc = sceneFor(story, k); return sc ? <ScenePicture scene={sc} compact /> : null; })()}
          <T kind="label" style={{ textAlign: 'center' }}>Sentence {k + 1} of {story.lines.length}</T>
          <Card style={{ gap: Spacing.md, paddingVertical: Spacing.xl }}>
            <Sentence words={line.words} size={34} activeWord={p.word} onWord={(w) => openWord(k, w)} center />
            {s.showEn ? <T style={{ textAlign: 'center' }}>{line.en}</T> : null}
            {s.showUr && line.ur ? <Ur size={19} style={[{ textAlign: 'center' }, p.urPlaying ? { color: c.brand } : undefined]}>{line.ur}</Ur> : null}
            {p.urPlaying ? <T style={{ textAlign: 'center', color: c.brand, fontFamily: Fonts.uiBold }}>Urdu meaning</T> : null}
            {p.turn ? <T style={{ textAlign: 'center', color: c.accent, fontFamily: Fonts.uiBold }}>Your turn — say it</T> : null}
          </Card>
          {k === story.lines.length - 1 ? <StoryEnd story={story} /> : null}
        </ScrollView>
      )}

      {/* slim progress bar + quick toggles + 5 spacious transport controls */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: c.card, borderTopWidth: 1, borderColor: c.line, ...shadow }}>
        <View style={{ height: 3, backgroundColor: c.line, width: '100%' }}>
          <View style={{ height: 3, width: progressPct, backgroundColor: c.brand }} />
        </View>
        <View style={{ paddingBottom: Math.max(insets.bottom, Spacing.sm), paddingTop: Spacing.sm, paddingHorizontal: Spacing.lg, gap: Spacing.sm, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
          {mic ? <RecordCompare lineKey={`${story.id}:${k}`} onNarrator={() => p.playOne(k)} beforeRecord={p.stop} /> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm }}>
            <QuickPill icon="repeat" label={s.rep === 1 ? 'Repeat' : s.rep === 0 ? 'Repeat ∞' : `${s.rep}×`} on={s.rep !== 1} onPress={cycleRep} />
            <QuickPill icon={s.showWords ? 'text' : 'text-outline'} label="Meanings" on={s.showWords} onPress={() => setSettings({ showWords: !s.showWords })} />
            {p.hasUrdu ? (
              <QuickPill icon={s.urVoice ? 'volume-high' : 'volume-mute-outline'} label="Urdu voice" on={s.urVoice} onPress={() => setSettings({ urVoice: !s.urVoice })} />
            ) : null}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' }}>
            <BarButton icon={mic ? 'mic' : 'mic-outline'} label="Record" on={mic} onPress={() => setMic((m) => !m)} />
            <BarButton icon="play-skip-back" label="Back" onPress={() => p.step(-1)} />
            <Pressable accessibilityRole="button" accessibilityLabel={p.busy ? 'Pause' : 'Play'} onPress={p.toggle}
              style={({ pressed }) => [{ width: 60, height: 60, borderRadius: 30, backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center', ...shadow }, pressed && { opacity: 0.85, transform: [{ scale: 0.96 }] }]}>
              {!p.loaded && p.busy ? <ActivityIndicator color={c.onBrand} /> : <Ionicons name={p.busy ? 'pause' : 'play'} size={28} color={c.onBrand} style={{ marginLeft: p.busy ? 0 : 3 }} />}
            </Pressable>
            <BarButton icon="play-skip-forward" label="Next" onPress={() => p.step(1)} />
            <BarButton icon="options-outline" label="Options" onPress={() => setSheet(true)} />
          </View>
        </View>
      </View>

      <StorySettings open={sheet} onClose={() => setSheet(false)} onSpeed={p.applyRate} hasUrdu={p.hasUrdu} />
      <WordSheet ctx={word} onClose={() => setWord(null)} onHearSentence={() => { const at = p.current; setWord(null); p.playOne(Math.max(0, at)); }} />
    </View>
  );
}

function QuickPill({ icon, label, onPress, on }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; on?: boolean }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!on }} onPress={onPress}
      style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.pill,
        backgroundColor: on ? c.brandSoft : c.cardAlt, borderWidth: 1, borderColor: on ? c.brand : c.line }, pressed && { opacity: 0.75 }]}>
      <Ionicons name={icon} size={14} color={on ? c.brand : c.textSecondary} />
      <Text numberOfLines={1} style={{ fontFamily: on ? Fonts.uiBold : Fonts.ui, fontSize: 12, color: on ? c.brand : c.textSecondary }}>{label}</Text>
    </Pressable>
  );
}

function BarButton({ icon, label, onPress, on }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; on?: boolean }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!on }} onPress={onPress} hitSlop={4}
      style={({ pressed }) => [{ alignItems: 'center', justifyContent: 'center', minWidth: 54, minHeight: 48, borderRadius: Radius.sm, paddingHorizontal: 4,
        backgroundColor: on ? c.brandSoft : 'transparent' }, pressed && { opacity: 0.7 }]}>
      <Ionicons name={icon} size={23} color={on ? c.brand : c.text} />
      <Text numberOfLines={1} style={{ fontFamily: on ? Fonts.uiBold : Fonts.ui, fontSize: 11, color: on ? c.brand : c.textSecondary, marginTop: 2 }}>{label}</Text>
    </Pressable>
  );
}

function StoryEnd({ story }: { story: Story }) {
  const c = useTheme();
  const best = useStore((x) => x.progress[story.id]);
  return (
    <Card style={{ gap: Spacing.md, marginTop: Spacing.md }}>
      <T kind="h2">Well done, you finished the story!</T>
      {story.vocab.length ? (
        <View style={{ gap: 6 }}>
          <T kind="label">Words from this story</T>
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: Spacing.sm }}>
            {story.vocab.map((v) => (
              <View key={v.ar} style={{ backgroundColor: c.cardAlt, borderRadius: Radius.sm, paddingHorizontal: 10, paddingVertical: 2, alignItems: 'center' }}>
                <Ar size={20} style={{ textAlign: 'center' }}>{v.ar}</Ar>
                <T kind="small" style={{ color: c.textSecondary }}>{v.en}</T>
              </View>
            ))}
          </View>
        </View>
      ) : null}
      {story.questions.length ? (
        <Button label={best ? `Questions again (best ${best.best}/${best.of})` : `Answer ${story.questions.length} questions`}
          icon={<Ionicons name="help-circle" size={20} color={c.onBrand} />} onPress={() => router.push(`/quiz/${story.id}`)} />
      ) : null}
    </Card>
  );
}
