// Native Umrah & Hajj Phrasebook: 131 travel phrases from Stories 7 to 13, with search, topic chips,
// saved phrases, audio playback from the story recordings, and a full-screen card to show someone.
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ar, Button, Card, Chip, T, Ur } from '@/components/ui';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { mediaUri } from '@/lib/content';
import { PHRASEBOOK_DATA } from '@/lib/course';
import { markPractised, toggleSavedPhrase, useStore } from '@/lib/store';
import type { Phrase } from '@/lib/types';

const phraseKey = (p: Phrase) => `${p.story}:${p.from}`;

export default function PhrasebookScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const showUr = useStore((s) => s.settings.showUr);
  const saved = useStore((s) => s.savedPhrases);
  const [topic, setTopic] = useState<string>('all');
  const [q, setQ] = useState('');
  const [showing, setShowing] = useState<Phrase | null>(null);

  // Single audio player reused across phrases; updates source cleanly on tap.
  const [active, setActive] = useState<Phrase | null>(null);
  const [playNonce, setPlayNonce] = useState(0);
  const src = useMemo(() => (active ? { uri: mediaUri(active.audio) } : null), [active]);
  const player = useAudioPlayer(src, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);
  const stopAtRef = useRef<number | null>(null);
  const seekedRef = useRef(0);

  useEffect(() => {
    if (!active || !status.isLoaded) return;
    if (seekedRef.current === playNonce) return;
    seekedRef.current = playNonce;
    stopAtRef.current = active.to;
    void player.seekTo(Math.max(0, active.from - 0.05)).then(() => {
      player.play();
      markPractised();
    }).catch(() => {
      player.play();
    });
  }, [active, playNonce, status.isLoaded, player]);

  useEffect(() => {
    const end = stopAtRef.current;
    if (end != null && status.playing && status.currentTime >= end) {
      player.pause();
      stopAtRef.current = null;
    } else if (status.didJustFinish) {
      stopAtRef.current = null;
    }
  }, [status.currentTime, status.playing, status.didJustFinish, player]);

  useEffect(() => () => { player.pause(); }, [player]);

  const hearPhrase = (p: Phrase) => {
    if (active && phraseKey(active) === phraseKey(p) && status.playing) {
      player.pause();
      stopAtRef.current = null;
      setActive(null);
      return;
    }
    player.pause();
    stopAtRef.current = p.to;
    setActive(p);
    setPlayNonce((n) => n + 1);
  };

  const savedSet = useMemo(() => new Set(saved), [saved]);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    const strip = (s: string) => s.replace(/[ً-ْٰ]/g, '');
    const nq = strip(query);
    const out: { key: string; topicTitle: string; phrase: Phrase }[] = [];
    for (const t of PHRASEBOOK_DATA.topics) {
      if (topic !== 'all' && topic !== 'saved' && t.id !== topic) continue;
      for (const p of t.phrases) {
        const k = phraseKey(p);
        if (topic === 'saved' && !savedSet.has(k)) continue;
        if (
          query &&
          !p.en.toLowerCase().includes(query) &&
          !p.tr.toLowerCase().includes(query) &&
          !(p.ur ?? '').includes(query) &&
          !strip(p.ar).includes(nq)
        ) continue;
        out.push({ key: k, topicTitle: t.title, phrase: p });
      }
    }
    return out;
  }, [topic, q, savedSet]);

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <FlatList
        data={rows}
        keyExtractor={(item) => item.key}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Math.max(insets.bottom, Spacing.xl), gap: Spacing.md, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}
        ListHeaderComponent={
          <View style={{ gap: Spacing.md }}>
            <T kind="muted">131 practical travel phrases from Stories 7 to 13. Search in English, Urdu, Arabic, or Latin letters — and tap Show to hold up a large black-on-white card.</T>
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Search (e.g. taxi, water, hotel, پاسپورٹ)"
              placeholderTextColor={c.textSecondary}
              style={{ minHeight: 46, borderRadius: Radius.pill, paddingHorizontal: Spacing.lg, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, color: c.text, fontFamily: Fonts.ui, fontSize: 15 }}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.sm }}>
              {[
                { id: 'all', label: 'All' },
                { id: 'saved', label: saved.length ? `Saved (${saved.length})` : 'Saved' },
                ...PHRASEBOOK_DATA.topics.map((t) => ({ id: t.id, label: `${t.icon} ${t.title.split(':')[0]}` })),
              ].map((t) => {
                const on = topic === t.id;
                return (
                  <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setTopic(t.id)}
                    style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.pill, backgroundColor: on ? c.brand : c.card, borderWidth: 1, borderColor: on ? c.brand : c.line }}>
                    <Text style={{ fontFamily: on ? Fonts.uiBold : Fonts.ui, fontSize: 13, color: on ? c.onBrand : c.text }}>{t.label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <T kind="small" style={{ color: c.textSecondary }}>{rows.length} phrase{rows.length === 1 ? '' : 's'}</T>
          </View>
        }
        ListEmptyComponent={
          <View style={{ alignItems: 'center', gap: Spacing.sm, paddingTop: Spacing.xxl }}>
            <Ionicons name="bookmark-outline" size={44} color={c.textSecondary} />
            <T kind="muted">{topic === 'saved' ? 'No saved phrases yet. Tap Save on any phrase.' : 'No phrase matches your search.'}</T>
          </View>
        }
        renderItem={({ item: { key, topicTitle, phrase: p } }) => {
          const isSaved = savedSet.has(key);
          const isPlaying = !!active && phraseKey(active) === key && status.playing;
          return (
            <Card style={{ gap: 6, borderWidth: 1, borderColor: isPlaying ? c.brand : c.line }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
                <Chip label={p.who === 'hear' ? 'You may hear' : 'You say'} tone={p.who === 'hear' ? 'accent' : 'soft'} />
                <T kind="small" style={{ color: c.textSecondary, flex: 1 }} numberOfLines={1}>{topicTitle}</T>
                <Pressable hitSlop={8} onPress={() => router.push(`/story/${p.story}`)}>
                  <T kind="small" style={{ color: c.brand, fontWeight: '700' }}>Story {p.story}</T>
                </Pressable>
              </View>
              <Ar size={26} style={{ color: c.brand }}>{p.ar}</Ar>
              {p.tr ? <T kind="small" style={{ fontStyle: 'italic', color: c.textSecondary }}>{p.tr}</T> : null}
              <T style={{ fontFamily: Fonts.uiBold, fontSize: 15 }}>{p.en}</T>
              {showUr && p.ur ? <Ur size={17}>{p.ur}</Ur> : null}
              <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: 4 }}>
                <Button kind={isPlaying ? 'primary' : 'soft'} label={isPlaying ? 'Stop' : 'Hear'} icon={<Ionicons name={isPlaying ? 'stop' : 'volume-high'} size={16} color={isPlaying ? c.onBrand : c.brand} />} onPress={() => hearPhrase(p)} style={{ flex: 1, minHeight: 42, paddingHorizontal: Spacing.sm }} />
                <Button kind="soft" label="Show" icon={<Ionicons name="expand-outline" size={16} color={c.brand} />} onPress={() => setShowing(p)} style={{ flex: 1, minHeight: 42, paddingHorizontal: Spacing.sm }} />
                <Button kind="ghost" label={isSaved ? 'Saved' : 'Save'} icon={<Ionicons name={isSaved ? 'bookmark' : 'bookmark-outline'} size={16} color={isSaved ? c.accent : c.brand} />} onPress={() => toggleSavedPhrase(key)} style={{ flex: 1, minHeight: 42, paddingHorizontal: Spacing.sm }} />
              </View>
            </Card>
          );
        }}
      />

      {/* Full-screen black-on-white card for reading easily outdoors / holding up to a driver or shopkeeper */}
      <Modal visible={!!showing} animationType="fade" onRequestClose={() => setShowing(null)}>
        <View style={{ flex: 1, backgroundColor: '#ffffff', paddingHorizontal: Spacing.xl, paddingTop: Math.max(insets.top, Spacing.xl), paddingBottom: Math.max(insets.bottom, Spacing.xl), justifyContent: 'space-between', alignItems: 'center' }}>
          <View />
          {showing ? (
            <View style={{ gap: Spacing.lg, alignItems: 'center', width: '100%' }}>
              <Text style={{ fontFamily: Fonts.arabicBold, fontSize: 42, lineHeight: 74, color: '#111111', writingDirection: 'rtl', textAlign: 'center' }}>
                {showing.ar}
              </Text>
              <Text style={{ fontFamily: Fonts.uiBold, fontSize: 18, color: '#444444', textAlign: 'center' }}>{showing.en}</Text>
              {showUr && showing.ur ? (
                <Text style={{ fontFamily: Fonts.urdu, fontSize: 22, lineHeight: 42, color: '#555555', writingDirection: 'rtl', textAlign: 'center' }}>{showing.ur}</Text>
              ) : null}
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', gap: Spacing.md, width: '100%', maxWidth: 420 }}>
            {showing ? (
              <Button label="Hear" icon={<Ionicons name="volume-high" size={18} color="#fff" />} onPress={() => hearPhrase(showing)} style={{ flex: 1, backgroundColor: '#0f5c45' }} />
            ) : null}
            <Button kind="ghost" label="Close" textColor="#111111" onPress={() => setShowing(null)} style={{ flex: 1, borderColor: '#bbbbbb' }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}
