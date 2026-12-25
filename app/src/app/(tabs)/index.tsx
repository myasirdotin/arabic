// Home: matches the full website course — Start here/Continue lesson, streak, lessons done,
// words known, Practise (6 tools), Stories shelf, and all 20 grammar lessons across 4 parts.
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ar, Button, Card, Chip, T } from '@/components/ui';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { mediaUri } from '@/lib/content';
import { getLesson, LESSONS_DATA } from '@/lib/course';
import { dueWords, nextLessonNumber, streak, useStore } from '@/lib/store';
import { useIndex } from '@/lib/use-content';

const PART_SHORT = ['The Noun', 'Phrases & Verbs', 'Going Deeper', 'Practice'];

export default function Home() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { index } = useIndex();
  const progress = useStore((s) => s.progress);
  const lessonsDone = useStore((s) => s.lessonsDone);
  const levelResult = useStore((s) => s.levelResult);
  const days = useStore((s) => s.days);
  const words = useStore((s) => s.words);
  const [part, setPart] = useState(1);

  const stories = index?.stories ?? [];
  const totalLessons = LESSONS_DATA.lessons.length;
  const completedLessons = LESSONS_DATA.lessons.filter((l) => lessonsDone[l.n]?.done).length;
  const wordsKnown = Object.values(words).filter((w) => w.box >= 1).length;
  const wordsSaved = Object.keys(words).length;
  const due = dueWords(words).length;
  const run = streak(days);

  const nextN = nextLessonNumber(lessonsDone, levelResult, totalLessons);
  const nextLesson = getLesson(nextN) ?? LESSONS_DATA.lessons[0];
  const lessonPct = `${Math.round((completedLessons / Math.max(1, totalLessons)) * 100)}%` as const;
  const activePart = LESSONS_DATA.parts[part - 1];
  const partLessons = LESSONS_DATA.lessons.filter((l) => l.part === part);

  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top + Spacing.lg, padding: Spacing.lg, gap: Spacing.lg, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
      {/* Hero / Start here card matching the website */}
      <View style={{ backgroundColor: c.brandSoft, borderRadius: Radius.lg, padding: Spacing.lg, borderWidth: 1, borderColor: c.line, gap: Spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm }}>
          <View style={{ flex: 1 }}>
            <T kind="label" style={{ color: c.brand }}>Khadeejah Learns Arabic</T>
            <T kind="title">Arabic, step by step</T>
            <T kind="muted">{levelResult ? `${levelResult.label} · recommended start Lesson ${levelResult.start}` : '20 grammar lessons · 13 stories · 7 practice tools'}</T>
          </View>
          <Ar size={22} style={{ color: c.brand }}>السَّلَامُ عَلَيْكُمْ</Ar>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(`/lesson/${nextLesson.n}`)}
          style={({ pressed }) => [{ backgroundColor: c.brand, borderRadius: Radius.md, padding: Spacing.md, flexDirection: 'row', alignItems: 'center', gap: Spacing.md }, pressed && { opacity: 0.9 }]}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontFamily: Fonts.uiBold, fontSize: 11, color: 'rgba(255,255,255,0.82)', letterSpacing: 0.6, textTransform: 'uppercase' }}>
              {completedLessons > 0 ? 'Continue learning' : 'Start here'}
            </Text>
            <Text style={{ fontFamily: Fonts.uiBold, fontSize: 17, color: '#fff' }}>
              Lesson {nextLesson.n} · {nextLesson.title}
            </Text>
          </View>
          <Ionicons name="arrow-forward-circle" size={28} color="#fff" />
        </Pressable>

        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <T kind="small" style={{ color: c.brand, fontWeight: '700' }}>{completedLessons} of {totalLessons} lessons completed</T>
            <T kind="small" style={{ color: c.textSecondary }}>{lessonPct}</T>
          </View>
          <View style={{ height: 7, borderRadius: 4, backgroundColor: c.card, overflow: 'hidden' }}>
            <View style={{ height: 7, width: lessonPct, borderRadius: 4, backgroundColor: c.brand }} />
          </View>
        </View>
      </View>

      {/* Streak · Lessons done · Words known */}
      <View style={{ flexDirection: 'row', gap: Spacing.md }}>
        <Stat icon="flame" tint={c.accent} value={String(run)} label="day streak" />
        <Stat icon="school" tint={c.brand} value={`${completedLessons}/${totalLessons}`} label="learning done" />
        <Stat icon="checkmark-circle" tint={c.good} value={String(wordsKnown || wordsSaved)} label={wordsKnown ? 'words known' : 'words saved'} />
      </View>

      {/* Practise — 6 tiles + Umrah & Hajj Phrasebook card */}
      <View style={{ gap: Spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T kind="h2">Practise</T>
          <Pressable onPress={() => router.push('/practice')} hitSlop={8}>
            <T kind="small" style={{ color: c.brand, fontWeight: '700' }}>See all →</T>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
          <PracticeTile icon="layers" label="Words" sub={due ? `${due} due` : `${wordsSaved} saved`} onPress={() => router.push('/words')} badge={due || undefined} />
          <PracticeTile icon="headset" label="Listen" sub="6 dialogues" onPress={() => router.push('/listen')} />
          <PracticeTile icon="mic" label="Speak" sub="Say it aloud" onPress={() => router.push('/speak')} />
          <PracticeTile icon="compass" label="Level test" sub={levelResult ? levelResult.label : 'Placement'} onPress={() => router.push('/level-test')} />
          <PracticeTile icon="flash" label="Verb quiz" sub="52 verbs" onPress={() => router.push('/verb-quiz')} />
          <PracticeTile icon="trophy" label="Final test" sub="36 questions" onPress={() => router.push('/lesson/20')} />
        </View>
        <Card onPress={() => router.push('/phrasebook')} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
          <View style={{ width: 44, height: 44, borderRadius: Radius.md, backgroundColor: c.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="airplane" size={22} color={c.brand} />
          </View>
          <View style={{ flex: 1 }}>
            <T kind="h2" style={{ fontSize: 16 }}>Umrah &amp; Hajj Phrasebook</T>
            <T kind="muted" style={{ fontSize: 13 }}>131 travel phrases with audio &amp; full-screen show card</T>
          </View>
          <Ionicons name="chevron-forward" size={20} color={c.textSecondary} />
        </Card>
      </View>

      {/* Stories shelf */}
      {stories.length ? (
        <View style={{ gap: Spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <T kind="h2">Stories</T>
            <Pressable onPress={() => router.push('/stories')} hitSlop={8}>
              <T kind="small" style={{ color: c.brand, fontWeight: '700' }}>All {stories.length} stories →</T>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.md }}>
            {stories.map((s) => (
              <Card key={s.id} onPress={() => router.push(`/story/${s.id}`)} style={{ width: 210, padding: 0, overflow: 'hidden' }}>
                {s.cover ? <Image source={{ uri: mediaUri(s.cover) }} style={{ width: '100%', height: 120 }} contentFit="cover" transition={200} /> : null}
                <View style={{ padding: Spacing.md, gap: 3 }}>
                  <Ar size={18}>{s.titleAr}</Ar>
                  <T kind="small" numberOfLines={1} style={{ fontWeight: '700' }}>{s.title}</T>
                  <View style={{ flexDirection: 'row', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                    <Chip label={s.level} />
                    {progress[s.id] ? <Chip label={`✓ ${progress[s.id].best}/${progress[s.id].of}`} tone="good" /> : null}
                  </View>
                </View>
              </Card>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* Grammar Lessons — 4 Parts matching the website */}
      <View style={{ gap: Spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T kind="h2">Lessons</T>
          <Pressable onPress={() => router.push('/lessons')} hitSlop={8}>
            <T kind="small" style={{ color: c.brand, fontWeight: '700' }}>All 20 lessons →</T>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.sm }}>
          {PART_SHORT.map((label, idx) => {
            const p = idx + 1;
            const on = part === p;
            return (
              <Pressable key={p} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setPart(p)}
                style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.pill, backgroundColor: on ? c.brand : c.card, borderWidth: 1, borderColor: on ? c.brand : c.line }}>
                <Text style={{ fontFamily: on ? Fonts.uiBold : Fonts.ui, fontSize: 13, color: on ? c.onBrand : c.text }}>
                  {p}. {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {activePart ? <T kind="muted" style={{ fontSize: 13 }}>{activePart.blurb}</T> : null}

        <View style={{ gap: Spacing.sm }}>
          {partLessons.map((l) => {
            const done = lessonsDone[l.n];
            return (
              <Card key={l.n} onPress={() => router.push(`/lesson/${l.n}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md }}>
                <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: done?.done ? c.good : c.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
                  {done?.done ? <Ionicons name="checkmark" size={20} color="#fff" /> : <Text style={{ fontFamily: Fonts.uiBold, fontSize: 14, color: c.brand }}>{l.n}</Text>}
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <T kind="h2" style={{ fontSize: 16 }}>{l.title}</T>
                  <T kind="muted" style={{ fontSize: 12 }} numberOfLines={1}>{l.desc}</T>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                  <Ar size={18} style={{ color: c.brand }}>{l.ar}</Ar>
                  {done?.quizBest !== undefined && done.quizOf ? (
                    <T kind="small" style={{ color: c.good, fontSize: 11 }}>{done.quizBest}/{done.quizOf}</T>
                  ) : null}
                </View>
              </Card>
            );
          })}
        </View>

        <Button kind="soft" label="Take the level test" icon={<Ionicons name="compass-outline" size={18} color={c.brand} />} onPress={() => router.push('/level-test')} style={{ marginTop: Spacing.xs }} />
      </View>

      <View style={{ height: Spacing.xl }} />
    </ScrollView>
  );

  function Stat({ icon, tint, value, label }: { icon: keyof typeof Ionicons.glyphMap; tint: string; value: string; label: string }) {
    return (
      <View style={{ flex: 1, backgroundColor: c.card, borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, borderColor: c.line, gap: 6 }}>
        <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={17} color={tint} />
        </View>
        <View>
          <T kind="h2">{value}</T>
          <T kind="muted" style={{ fontSize: 12 }}>{label}</T>
        </View>
      </View>
    );
  }

  function PracticeTile({ icon, label, sub, onPress, badge }: { icon: keyof typeof Ionicons.glyphMap; label: string; sub: string; onPress: () => void; badge?: number }) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [{ width: '31.5%', flexGrow: 1, backgroundColor: c.card, borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, borderColor: c.line, gap: 6 }, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: c.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={icon} size={18} color={c.brand} />
          </View>
          {badge ? (
            <View style={{ backgroundColor: c.accent, borderRadius: Radius.pill, paddingHorizontal: 6, paddingVertical: 1 }}>
              <Text style={{ fontFamily: Fonts.uiBold, fontSize: 10, color: '#fff' }}>{badge}</Text>
            </View>
          ) : null}
        </View>
        <View>
          <Text style={{ fontFamily: Fonts.uiBold, fontSize: 14, color: c.text }} numberOfLines={1}>{label}</Text>
          <Text style={{ fontFamily: Fonts.ui, fontSize: 11, color: c.textSecondary }} numberOfLines={1}>{sub}</Text>
        </View>
      </Pressable>
    );
  }
}
