// The sheet that slides up when a word is tapped: how to say it, its meaning in English and Urdu, its root,
// what it is doing in the sentence, why it looks this way, and a button to keep it in "My words".
import { Ionicons } from '@expo/vector-icons';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ar, Button, Chip, T, Ur } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { mediaUri, rootFamily } from '@/lib/content';
import { toggleWord, useStore } from '@/lib/store';
import type { Word } from '@/lib/types';

export type WordContext = { word: Word; line: { ar: string; en: string }; story: number };

export function WordSheet({ ctx, onClose, onHearSentence }: { ctx: WordContext | null; onClose: () => void; onHearSentence?: () => void }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const showUr = useStore((s) => s.settings.showUr);
  const saved = useStore((s) => (ctx ? !!s.words[ctx.word.key] : false));
  const playerRef = useRef<AudioPlayer | null>(null);
  const w = ctx?.word;

  useEffect(() => () => { playerRef.current?.remove(); playerRef.current = null; }, [ctx]);

  const playWord = () => {
    if (!w?.audio) return;
    playerRef.current?.remove();
    const p = createAudioPlayer({ uri: mediaUri(w.audio) });
    playerRef.current = p;
    p.play();
  };

  // the other story words built on the same root; shown when the root is tapped
  const family = rootFamily(w?.root);
  const [familyFor, setFamilyFor] = useState<string | null>(null); // the word whose family is open; another word starts closed
  const showFamily = !!w && familyFor === w.key;
  return (
    <Modal visible={!!ctx} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' }} onPress={onClose} accessibilityLabel="Close" />
      {w ? (
        <View style={{ backgroundColor: c.card, borderTopLeftRadius: Radius.lg, borderTopRightRadius: Radius.lg, paddingBottom: insets.bottom + Spacing.lg, maxHeight: '75%' }}>
          <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: c.line, marginTop: 10 }} />
          <ScrollView contentContainerStyle={{ padding: Spacing.xl, gap: Spacing.sm }}>
            <Ar size={40} style={{ textAlign: 'center', color: c.brand }}>{w.key}</Ar>
            {w.audio ? (
              <Button kind="soft" label="Hear word" icon={<Ionicons name="volume-medium" size={18} color={c.brand} />} onPress={playWord} style={{ alignSelf: 'center' }} />
            ) : null}
            {w.tr ? <T kind="muted" style={{ textAlign: 'center', fontStyle: 'italic', fontSize: 16 }}>{w.tr}</T> : null}
            <T kind="h2" style={{ textAlign: 'center' }}>{w.en ?? '—'}</T>
            {showUr && w.ur ? <Ur size={20} style={{ textAlign: 'center' }}>{w.ur}</Ur> : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, justifyContent: 'center', marginTop: Spacing.xs }}>
              {w.root && family ? (
                <Pressable accessibilityRole="button" accessibilityLabel={`Root ${w.root}: show the ${family.length} words built on it`} hitSlop={10} onPress={() => setFamilyFor(showFamily ? null : w.key)}>
                  <Chip label={`Root \u2068${w.root}\u2069 · ${family.length} words ${showFamily ? '▾' : '›'}`} tone={showFamily ? 'good' : 'soft'} />
                </Pressable>
              ) : w.root ? <Chip label={`Root ${w.root}`} /> : null}
              {w.form ? <Chip label={w.form} /> : null}
            </View>
            {showFamily && family ? (
              <View style={{ backgroundColor: c.cardAlt, borderRadius: Radius.md, padding: Spacing.md, marginTop: Spacing.sm }}>
                <T kind="label">Words from this root</T>
                <T kind="muted" style={{ marginTop: 2 }}>They are built on the same letters, so their meanings are related.</T>
                {family.map((f) => (
                  <View key={f.ar} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderTopWidth: 1, borderTopColor: c.line, marginTop: Spacing.sm, paddingTop: Spacing.sm }}>
                    <View style={{ flex: 1 }}>
                      <T>{f.en}</T>
                      <T kind="muted" style={{ fontSize: 13 }}>{f.stories.length > 1 ? 'Stories' : 'Story'} {f.stories.join(', ')}</T>
                    </View>
                    <Ar size={24} style={{ color: c.brand }}>{f.ar}</Ar>
                  </View>
                ))}
              </View>
            ) : null}
            {w.base && w.base !== w.key ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: Spacing.sm }}>
                <T kind="muted">Basic form:</T><Ar size={22}>{w.base}</Ar><T kind="muted">{w.baseEn ? `(${w.baseEn})` : ''}</T>
              </View>
            ) : null}
            {w.note ? (
              <View style={{ backgroundColor: c.cardAlt, borderRadius: Radius.md, padding: Spacing.md, marginTop: Spacing.sm }}>
                <T kind="label">Why it looks like this</T>
                <T style={{ marginTop: 4 }}>{w.note}</T>
              </View>
            ) : null}
            {ctx ? (
              <View style={{ borderLeftWidth: 3, borderLeftColor: c.brand, paddingLeft: Spacing.md, marginTop: Spacing.sm }}>
                <T kind="label">In the story</T>
                <Ar size={22}>{ctx.line.ar}</Ar>
                <T kind="muted">{ctx.line.en}</T>
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md }}>
              {onHearSentence ? (
                <Button kind="soft" label="Hear sentence" icon={<Ionicons name="volume-high" size={18} color={c.brand} />} onPress={onHearSentence} style={{ flex: 1 }} />
              ) : null}
              <Button
                kind={saved ? 'soft' : 'primary'}
                label={saved ? 'In my words' : 'Save word'}
                icon={<Ionicons name={saved ? 'star' : 'star-outline'} size={18} color={saved ? c.brand : c.onBrand} />}
                onPress={() => {
                  if (!ctx) return;
                  if (Platform.OS !== 'web') void Haptics.selectionAsync();
                  toggleWord({ ar: w.key, en: w.en ?? '', ur: w.ur, tr: w.tr, root: w.root, audio: w.audio ?? null, example: { ar: ctx.line.ar, en: ctx.line.en, story: ctx.story } });
                }}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
        </View>
      ) : null}
    </Modal>
  );
}
