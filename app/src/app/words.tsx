// My words: every word the learner saved, how well it is known, and the button to review the ones that are due.
import { Ionicons } from '@expo/vector-icons';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, TextInput, View } from 'react-native';

import { Ar, Button, Card, Segments, T, Ur } from '@/components/ui';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { mediaUri } from '@/lib/content';
import { dueWords, restoreWord, toggleWord, useStore, type SavedWord } from '@/lib/store';

const BOX = ['New', 'Learning', 'Learning', 'Good', 'Strong', 'Known'];
type Filter = 'all' | 'due' | 'learning' | 'known';

export default function Words() {
  const c = useTheme();
  const words = useStore((s) => s.words);
  const showUr = useStore((s) => s.settings.showUr);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [removed, setRemoved] = useState<SavedWord | null>(null);
  const playerRef = useRef<AudioPlayer | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    playerRef.current?.remove();
    if (undoTimer.current) clearTimeout(undoTimer.current);
  }, []);

  const dueList = dueWords(words);
  const due = dueList.length;
  const totalCount = Object.keys(words).length;
  const list = useMemo(() => {
    const strip = (x: string) => x.replace(/[ً-ْٰ]/g, '');
    const n = strip(q.trim().toLowerCase());
    const dueSet = new Set(dueWords(words).map((w) => w.ar));
    return Object.values(words)
      .filter((w) => {
        if (filter === 'due' && !dueSet.has(w.ar)) return false;
        if (filter === 'learning' && w.box >= 4) return false;
        if (filter === 'known' && w.box < 4) return false;
        return !n || strip(w.ar).includes(n) || w.en.toLowerCase().includes(n) || (w.tr ?? '').toLowerCase().includes(n);
      })
      .sort((a, b) => b.added - a.added);
  }, [words, q, filter]);

  const playWord = (audio?: string | null) => {
    if (!audio) return;
    playerRef.current?.remove();
    const p = createAudioPlayer({ uri: mediaUri(audio) });
    playerRef.current = p;
    p.play();
  };

  const removeWord = (w: SavedWord) => {
    if (undoTimer.current) clearTimeout(undoTimer.current);
    setRemoved(w);
    toggleWord({ ar: w.ar, en: w.en, ur: w.ur, tr: w.tr, root: w.root, audio: w.audio ?? null, example: w.example });
    undoTimer.current = setTimeout(() => setRemoved(null), 5000);
  };

  const undoRemove = () => {
    if (!removed) return;
    if (undoTimer.current) clearTimeout(undoTimer.current);
    restoreWord(removed);
    setRemoved(null);
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={list}
        keyExtractor={(w) => w.ar}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: Spacing.lg, paddingBottom: removed ? 88 : Spacing.lg, gap: Spacing.md, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}
        ListHeaderComponent={
          <View style={{ gap: Spacing.md, marginBottom: Spacing.sm }}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
              <View style={{ flex: 1 }}>
                <T kind="h2">{due ? `${due} word${due === 1 ? '' : 's'} to review` : 'All caught up'}</T>
                <T kind="muted">{totalCount} saved · a little every day works best</T>
              </View>
              <Button label="Review" disabled={!due} onPress={() => router.push('/review')} />
            </Card>
            {totalCount > 0 ? (
              <Segments<Filter>
                value={filter}
                onChange={setFilter}
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'due', label: due ? `Due (${due})` : 'Due' },
                  { value: 'learning', label: 'Learning' },
                  { value: 'known', label: 'Known' },
                ]}
              />
            ) : null}
            {totalCount > 4 ? (
              <TextInput value={q} onChangeText={setQ} placeholder="Search my words" placeholderTextColor={c.textSecondary}
                style={{ minHeight: 46, borderRadius: Radius.pill, paddingHorizontal: Spacing.lg, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, color: c.text, fontFamily: Fonts.ui, fontSize: 15 }} />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <View style={{ alignItems: 'center', gap: Spacing.md, paddingTop: Spacing.xxl }}>
            <Ionicons name="star-outline" size={48} color={c.textSecondary} />
            <T kind="muted" style={{ textAlign: 'center' }}>{q || filter !== 'all' ? 'No saved word matches.' : 'Tap a word in a story, then “Save word”. It will appear here to practise.'}</T>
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
            {w.audio ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`Hear ${w.en}`} hitSlop={8} onPress={() => playWord(w.audio)}>
                <Ionicons name="volume-medium-outline" size={22} color={c.brand} />
              </Pressable>
            ) : null}
            <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${w.en}`} hitSlop={8} onPress={() => removeWord(w)}>
              <Ionicons name="star" size={22} color={c.accent} />
            </Pressable>
          </Card>
        )}
      />
      {removed ? (
        <View style={{ position: 'absolute', left: Spacing.lg, right: Spacing.lg, bottom: Spacing.lg, maxWidth: MaxContentWidth, alignSelf: 'center',
          backgroundColor: c.card, borderRadius: Radius.md, borderWidth: 1, borderColor: c.line, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm,
          flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
          <T kind="small" style={{ flex: 1 }} numberOfLines={1}>Removed “{removed.en || removed.ar}”</T>
          <Button kind="soft" label="Undo" onPress={undoRemove} style={{ minHeight: 38, paddingHorizontal: Spacing.md }} />
        </View>
      ) : null}
    </View>
  );
}
