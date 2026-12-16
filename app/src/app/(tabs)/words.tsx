// My words: every word the learner saved, how well it is known, and the button to review the ones that are due.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, TextInput, View } from 'react-native';

import { Ar, Button, Card, T, Ur } from '@/components/ui';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dueWords, toggleWord, useStore } from '@/lib/store';

const BOX = ['New', 'Learning', 'Learning', 'Good', 'Strong', 'Known'];

export default function Words() {
  const c = useTheme();
  const words = useStore((s) => s.words);
  const showUr = useStore((s) => s.settings.showUr);
  const [q, setQ] = useState('');
  const due = dueWords(words).length;
  const list = useMemo(() => {
    const strip = (x: string) => x.replace(/[ً-ْٰ]/g, '');
    const n = strip(q.trim().toLowerCase());
    return Object.values(words)
      .filter((w) => !n || strip(w.ar).includes(n) || w.en.toLowerCase().includes(n) || (w.tr ?? '').toLowerCase().includes(n))
      .sort((a, b) => b.added - a.added);
  }, [words, q]);

  return (
    <FlatList
      data={list}
      keyExtractor={(w) => w.ar}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: Spacing.lg, gap: Spacing.md, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}
      ListHeaderComponent={
        <View style={{ gap: Spacing.md, marginBottom: Spacing.sm }}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
            <View style={{ flex: 1 }}>
              <T kind="h2">{due ? `${due} word${due === 1 ? '' : 's'} to review` : 'All caught up'}</T>
              <T kind="muted">{Object.keys(words).length} saved · a little every day works best</T>
            </View>
            <Button label="Review" disabled={!due} onPress={() => router.push('/review')} />
          </Card>
          {Object.keys(words).length > 4 ? (
            <TextInput value={q} onChangeText={setQ} placeholder="Search my words" placeholderTextColor={c.textSecondary}
              style={{ minHeight: 46, borderRadius: Radius.pill, paddingHorizontal: Spacing.lg, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, color: c.text, fontFamily: Fonts.ui, fontSize: 15 }} />
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <View style={{ alignItems: 'center', gap: Spacing.md, paddingTop: Spacing.xxl }}>
          <Ionicons name="star-outline" size={48} color={c.textSecondary} />
          <T kind="muted" style={{ textAlign: 'center' }}>{q ? 'No saved word matches.' : 'Tap a word in a story, then “Save word”. It will appear here to practise.'}</T>
        </View>
      }
      renderItem={({ item: w }) => (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md }}>
          <View style={{ flex: 1 }}>
            <T kind="h2">{w.en}</T>
            {w.tr ? <T kind="muted" style={{ fontStyle: 'italic' }}>{w.tr}</T> : null}
            <View style={{ flexDirection: 'row', gap: 3, marginTop: 6 }} accessibilityLabel={BOX[w.box]}>
              {[1, 2, 3, 4, 5].map((b) => <View key={b} style={{ width: 14, height: 5, borderRadius: 3, backgroundColor: b <= w.box ? c.brand : c.line }} />)}
              <T kind="small" style={{ color: c.textSecondary, marginLeft: 6, lineHeight: 8, fontSize: 11 }}>{BOX[w.box]}</T>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Ar size={28} style={{ color: c.brand }}>{w.ar}</Ar>
            {showUr && w.ur ? <Ur size={15}>{w.ur}</Ur> : null}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${w.en}`} hitSlop={8}
            onPress={() => toggleWord({ ar: w.ar, en: w.en, ur: w.ur, tr: w.tr, root: w.root, example: w.example })}>
            <Ionicons name="star" size={22} color={c.accent} />
          </Pressable>
        </Card>
      )}
    />
  );
}
