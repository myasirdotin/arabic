// Lessons tab: all 20 grammar lessons grouped into the 4 course parts, with search and progress tracking.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Ar, Card, Chip, T } from '@/components/ui';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { LESSONS_DATA, LEVEL_LABELS } from '@/lib/course';
import { useStore } from '@/lib/store';

export default function LessonsScreen() {
  const c = useTheme();
  const lessonsDone = useStore((s) => s.lessonsDone);
  const levelResult = useStore((s) => s.levelResult);
  const [part, setPart] = useState<number>(0); // 0 = all
  const [q, setQ] = useState('');

  const completed = LESSONS_DATA.lessons.filter((l) => lessonsDone[l.n]?.done).length;
  const pct = `${Math.round((completed / Math.max(1, LESSONS_DATA.lessons.length)) * 100)}%` as const;

  const filteredParts = useMemo(() => {
    const query = q.trim().toLowerCase();
    return LESSONS_DATA.parts
      .map((p, idx) => {
        const partNum = idx + 1;
        if (part !== 0 && part !== partNum) return null;
        const items = LESSONS_DATA.lessons.filter((l) => {
          if (l.part !== partNum) return false;
          if (!query) return true;
          return l.title.toLowerCase().includes(query) || l.desc.toLowerCase().includes(query) || l.ar.includes(query) || String(l.n) === query;
        });
        return items.length ? { partNum, ...p, items } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [part, q]);

  return (
    <ScrollView contentContainerStyle={{ padding: Spacing.lg, gap: Spacing.md, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
      <Card style={{ gap: Spacing.sm, backgroundColor: c.brandSoft, borderColor: c.line, borderWidth: 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <T kind="h2">Grammar course</T>
          <T kind="small" style={{ color: c.brand, fontWeight: '700' }}>{completed} / {LESSONS_DATA.lessons.length} done</T>
        </View>
        <View style={{ height: 7, borderRadius: 4, backgroundColor: c.card, overflow: 'hidden' }}>
          <View style={{ height: 7, width: pct, borderRadius: 4, backgroundColor: c.brand }} />
        </View>
        {levelResult ? (
          <T kind="small" style={{ color: c.textSecondary }}>Placement result: {levelResult.label} · Start at Lesson {levelResult.start}</T>
        ) : (
          <Pressable onPress={() => router.push('/level-test')}>
            <T kind="small" style={{ color: c.brand, fontWeight: '700' }}>Not sure where to start? Take the level test →</T>
          </Pressable>
        )}
      </Card>

      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Search 20 lessons (e.g. noun, verbs, negation)"
        placeholderTextColor={c.textSecondary}
        style={{ minHeight: 46, borderRadius: Radius.pill, paddingHorizontal: Spacing.lg, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, color: c.text, fontFamily: Fonts.ui, fontSize: 15 }}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.sm }}>
        {[{ id: 0, label: 'All (20)' }, { id: 1, label: '1. Noun' }, { id: 2, label: '2. Phrases & Verbs' }, { id: 3, label: '3. Deeper' }, { id: 4, label: '4. Practice' }].map((t) => {
          const on = part === t.id;
          return (
            <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setPart(t.id)}
              style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.pill, backgroundColor: on ? c.brand : c.card, borderWidth: 1, borderColor: on ? c.brand : c.line }}>
              <Text style={{ fontFamily: on ? Fonts.uiBold : Fonts.ui, fontSize: 13, color: on ? c.onBrand : c.text }}>{t.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {filteredParts.map((sec) => (
        <View key={sec.partNum} style={{ gap: Spacing.sm, marginTop: Spacing.xs }}>
          <View>
            <T kind="label" style={{ color: c.brand }}>{sec.name}</T>
            <T kind="muted" style={{ fontSize: 13 }}>{sec.blurb}</T>
          </View>
          {sec.items.map((l) => {
            const done = lessonsDone[l.n];
            return (
              <Card key={l.n} onPress={() => router.push(`/lesson/${l.n}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: done?.done ? c.good : c.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
                  {done?.done ? <Ionicons name="checkmark" size={20} color="#fff" /> : <Text style={{ fontFamily: Fonts.uiBold, fontSize: 15, color: c.brand }}>{l.n}</Text>}
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' }}>
                    <T kind="h2" style={{ fontSize: 16, flex: 1 }}>{l.title}</T>
                    <Ar size={18} style={{ color: c.brand }}>{l.ar}</Ar>
                  </View>
                  <T kind="muted" style={{ fontSize: 13 }}>{l.desc}</T>
                  <View style={{ flexDirection: 'row', gap: 6, marginTop: 2, flexWrap: 'wrap' }}>
                    <Chip label={LEVEL_LABELS[l.level]} />
                    {l.quizCount ? <Chip label={`${l.quizCount} quiz Qs`} /> : null}
                    {done?.quizBest !== undefined && done.quizOf ? <Chip label={`✓ ${done.quizBest}/${done.quizOf}`} tone="good" /> : null}
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      ))}
      <View style={{ height: Spacing.xl }} />
    </ScrollView>
  );
}
