// Native reader for all 20 grammar lessons, including tables, vocab grids, examples, callouts,
// tap-to-reveal exercises, and embedded interactive quizzes.
import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { QuizBlock, RichText } from '@/components/rich-text';
import { Ar, Button, Card, Chip, T } from '@/components/ui';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getLesson, LESSONS_DATA, LEVEL_LABELS, SITE_BASE } from '@/lib/course';
import { saveLessonQuiz, toggleLessonDone, useStore } from '@/lib/store';
import type { LessonBlock } from '@/lib/types';

export default function LessonScreen() {
  const { n } = useLocalSearchParams<{ n: string }>();
  const num = Number(n);
  const lesson = getLesson(num);
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const progress = useStore((s) => s.lessonsDone[num]);
  const [quizScores, setQuizScores] = useState<Record<number, { score: number; total: number }>>({});

  if (!lesson) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: Spacing.md, backgroundColor: c.background }}>
        <T kind="h2">Lesson not found</T>
        <Button label="Back to lessons" onPress={() => router.back()} />
      </View>
    );
  }

  const part = LESSONS_DATA.parts[lesson.part - 1];
  const prev = getLesson(num - 1);
  const next = getLesson(num + 1);

  const handleQuizDone = (idx: number, score: number, total: number) => {
    const nextScores = { ...quizScores, [idx]: { score, total } };
    setQuizScores(nextScores);
    if (lesson.quizCount > 0) {
      const sumScore = Object.values(nextScores).reduce((a, b) => a + b.score, 0);
      const sumTotal = Object.values(nextScores).reduce((a, b) => a + b.total, 0);
      saveLessonQuiz(lesson.n, sumScore, Math.max(lesson.quizCount, sumTotal));
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Stack.Screen
        options={{
          title: `Lesson ${lesson.n}`,
          headerStyle: { backgroundColor: c.background },
          headerTintColor: c.brand,
          headerTitleStyle: { fontFamily: Fonts.uiBold, color: c.text },
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open on website"
              hitSlop={8}
              onPress={() => void WebBrowser.openBrowserAsync(SITE_BASE + lesson.file)}>
              <Ionicons name="open-outline" size={20} color={c.brand} />
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Math.max(insets.bottom, Spacing.xl) + 24, gap: Spacing.md, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
        <Card style={{ gap: Spacing.sm, backgroundColor: c.brandSoft, borderColor: c.line, borderWidth: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' }}>
            <T kind="label" style={{ flex: 1, color: c.brand }}>{part?.name ?? `Lesson ${lesson.n}`}</T>
            <Chip label={LEVEL_LABELS[lesson.level]} />
            {progress?.done ? <Chip label="✓ Done" tone="good" /> : null}
          </View>
          <Ar size={30} style={{ textAlign: 'right', color: c.brand }}>{lesson.ar}</Ar>
          <T kind="title">{lesson.title}</T>
          <T kind="muted">{lesson.lead}</T>
        </Card>

        {lesson.blocks.map((block, i) => (
          <BlockRenderer key={i} block={block} idx={i} onQuizDone={handleQuizDone} />
        ))}

        <Card style={{ gap: Spacing.md, marginTop: Spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
            <Ionicons name={progress?.done ? 'checkmark-circle' : 'ellipse-outline'} size={28} color={progress?.done ? c.good : c.textSecondary} />
            <View style={{ flex: 1 }}>
              <T kind="h2">{progress?.done ? 'Lesson completed' : 'Finished reading?'}</T>
              <T kind="muted">
                {progress?.quizBest !== undefined && progress.quizOf
                  ? `Best quiz score: ${progress.quizBest}/${progress.quizOf}`
                  : 'Mark this lesson done to update your progress.'}
              </T>
            </View>
          </View>
          <Button
            kind={progress?.done ? 'soft' : 'primary'}
            label={progress?.done ? 'Completed ✓ (tap to undo)' : 'Mark lesson complete'}
            onPress={() => toggleLessonDone(lesson.n)}
          />
        </Card>

        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          {prev ? (
            <Button kind="ghost" label={`← L${prev.n}`} onPress={() => router.replace(`/lesson/${prev.n}`)} style={{ flex: 1 }} />
          ) : <View style={{ flex: 1 }} />}
          {next ? (
            <Button label={`Next: ${next.title} →`} onPress={() => router.replace(`/lesson/${next.n}`)} style={{ flex: 2 }} />
          ) : (
            <Button label="Back to Practice →" onPress={() => router.replace('/practice')} style={{ flex: 2 }} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function BlockRenderer({ block, idx, onQuizDone }: { block: LessonBlock; idx: number; onQuizDone: (idx: number, s: number, t: number) => void }) {
  const c = useTheme();
  const [open, setOpen] = useState(false);

  if (block.type === 'h2') {
    return <T kind="h2" style={{ marginTop: Spacing.sm, fontSize: 21 }}>{block.text}</T>;
  }
  if (block.type === 'h3') {
    return <T kind="h2" style={{ fontSize: 17, marginTop: 4 }}>{block.text}</T>;
  }
  if (block.type === 'p') {
    return <RichText content={block.text} />;
  }
  if (block.type === 'list') {
    return (
      <View style={{ gap: 6, paddingLeft: 4 }}>
        {block.items.map((item, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
            <Text style={{ fontFamily: Fonts.uiBold, fontSize: 14, color: c.brand, marginTop: 2 }}>{block.ordered ? `${i + 1}.` : '•'}</Text>
            <View style={{ flex: 1 }}><RichText content={item} /></View>
          </View>
        ))}
      </View>
    );
  }
  if (block.type === 'table') {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 2 }}>
        <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: Radius.md, overflow: 'hidden', backgroundColor: c.card }}>
          {block.head.length ? (
            <View style={{ flexDirection: 'row', backgroundColor: c.cardAlt, borderBottomWidth: 1, borderColor: c.line }}>
              {block.head.map((h, i) => (
                <View key={i} style={{ width: Math.max(96, Math.min(180, h.length * 10 + 32)), paddingHorizontal: 10, paddingVertical: 8 }}>
                  <Text style={{ fontFamily: Fonts.uiBold, fontSize: 12, color: c.textSecondary }}>{h}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {block.rows.map((row, ri) => (
            <View key={ri} style={{ flexDirection: 'row', borderTopWidth: ri ? 1 : 0, borderColor: c.line }}>
              {row.map((cell, ci) => {
                const headLen = block.head[ci]?.length ?? 10;
                return (
                  <View key={ci} style={{ width: Math.max(96, Math.min(180, headLen * 10 + 32)), paddingHorizontal: 10, paddingVertical: 8, justifyContent: 'center' }}>
                    <RichText content={cell} style={{ fontSize: 14, lineHeight: 20 }} arabicSize={19} />
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    );
  }
  if (block.type === 'vocab') {
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
        {block.items.map((v, i) => (
          <View key={i} style={{ flexGrow: 1, minWidth: '45%', backgroundColor: c.card, borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, borderColor: c.line, alignItems: 'center', gap: 2 }}>
            <Ar size={24} style={{ color: c.brand, textAlign: 'center' }}>{v.ar}</Ar>
            {v.tr ? <T kind="small" style={{ fontStyle: 'italic', color: c.textSecondary, textAlign: 'center' }}>{v.tr}</T> : null}
            <T kind="small" style={{ fontWeight: '700', textAlign: 'center' }}>{v.en}</T>
          </View>
        ))}
      </View>
    );
  }
  if (block.type === 'examples') {
    return (
      <View style={{ gap: Spacing.sm }}>
        {block.items.map((ex, i) => (
          <Card key={i} style={{ gap: 4, padding: Spacing.md }}>
            {ex.ar ? <Ar size={24} style={{ color: c.brand }}>{ex.ar}</Ar> : null}
            {ex.tr ? <T kind="small" style={{ fontStyle: 'italic', color: c.textSecondary }}>{ex.tr}</T> : null}
            {ex.en ? <T style={{ fontFamily: Fonts.uiBold, fontSize: 15 }}>{ex.en}</T> : null}
            {ex.why ? <T kind="muted" style={{ fontSize: 13 }}>{ex.why}</T> : null}
          </Card>
        ))}
      </View>
    );
  }
  if (block.type === 'box') {
    const borderColor = block.kind === 'warn' ? c.bad : block.kind === 'tip' ? c.good : block.kind === 'goals' || block.kind === 'summary' ? c.brand : c.accent;
    const bg = block.kind === 'tip' || block.kind === 'goals' || block.kind === 'summary' ? c.brandSoft : c.cardAlt;
    return (
      <View style={{ backgroundColor: bg, borderLeftWidth: 4, borderLeftColor: borderColor, borderRadius: Radius.md, padding: Spacing.md, gap: Spacing.sm }}>
        {block.blocks.map((sub, si) => (
          <BlockRenderer key={si} block={sub} idx={idx * 100 + si} onQuizDone={onQuizDone} />
        ))}
      </View>
    );
  }
  if (block.type === 'reveal') {
    return (
      <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: Radius.md, backgroundColor: c.card, overflow: 'hidden' }}>
        <Pressable accessibilityRole="button" onPress={() => setOpen((o) => !o)}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.md, gap: Spacing.sm }}>
          <T kind="h2" style={{ fontSize: 15, flex: 1 }}>{block.title}</T>
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={c.brand} />
        </Pressable>
        {open ? (
          <View style={{ padding: Spacing.md, paddingTop: 0, gap: Spacing.sm, borderTopWidth: 1, borderColor: c.line }}>
            {block.body.map((sub, si) => (
              <BlockRenderer key={si} block={sub} idx={idx * 100 + si} onQuizDone={onQuizDone} />
            ))}
          </View>
        ) : null}
      </View>
    );
  }
  if (block.type === 'quiz') {
    return <QuizBlock questions={block.questions} onComplete={(s, t) => onQuizDone(idx, s, t)} />;
  }
  return null;
}
