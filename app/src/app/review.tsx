// Review the saved words that are due: see the Arabic, think of the meaning, turn the card, then say whether
// you knew it. Known words come back later and later; missed ones come back soon.
import { Ionicons } from '@expo/vector-icons';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ar, Button, Card, Chip, T, Ur } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { mediaUri } from '@/lib/content';
import { dueWords, getState, reviewWord, useStore, type SavedWord } from '@/lib/store';

type QueueItem = { word: SavedWord; retry: boolean };

export default function Review() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const showUr = useStore((s) => s.settings.showUr);
  const [queue, setQueue] = useState<QueueItem[]>(() => dueWords(getState().words).slice(0, 20).map((word) => ({ word, retry: false })));
  const [initialCount] = useState(() => queue.length);
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [firstTryKnew, setFirstTryKnew] = useState(0);
  const playerRef = useRef<AudioPlayer | null>(null);

  useEffect(() => () => { playerRef.current?.remove(); playerRef.current = null; }, [i]);

  if (!initialCount || i >= queue.length) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, paddingBottom: Math.max(insets.bottom, Spacing.xl), gap: Spacing.lg, backgroundColor: c.background }}>
        <Ionicons name="checkmark-done-circle" size={68} color={c.good} />
        <T kind="h2" style={{ textAlign: 'center' }}>{initialCount ? `Done! You knew ${firstTryKnew} of ${initialCount} on the first try.` : 'Nothing to review right now.'}</T>
        <T kind="muted" style={{ textAlign: 'center' }}>{initialCount ? 'Alhamdulillah. The words will come back when it is time to see them again.' : 'Save words from the stories, and they will come here when it is time to practise them.'}</T>
        <Button label="Close" onPress={() => router.back()} />
      </View>
    );
  }

  const item = queue[i];
  const w = item.word;
  const pct = `${Math.round((i / Math.max(1, queue.length)) * 100)}%` as const;
  const playWord = () => {
    if (!w.audio) return;
    playerRef.current?.remove();
    const p = createAudioPlayer({ uri: mediaUri(w.audio) });
    playerRef.current = p;
    p.play();
  };
  const answer = (k: boolean) => {
    reviewWord(w.ar, k);
    if (k && !item.retry) setFirstTryKnew((n) => n + 1);
    if (!k) {
      // Bring missed words back once more at the end of this session (capped to avoid infinite loops)
      const retriesSoFar = queue.filter((q) => q.word.ar === w.ar && q.retry).length;
      if (retriesSoFar < 2) setQueue((q) => [...q, { word: w, retry: true }]);
    }
    setOpen(false);
    setI(i + 1);
  };

  return (
    <View style={{ flex: 1, padding: Spacing.lg, paddingBottom: Math.max(insets.bottom, Spacing.lg), gap: Spacing.lg, backgroundColor: c.background, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
      <View style={{ gap: Spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T kind="label">Card {i + 1} of {queue.length}</T>
          {item.retry ? <Chip label="Try again" tone="accent" /> : null}
        </View>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: c.line, overflow: 'hidden' }}>
          <View style={{ height: 6, width: pct, borderRadius: 3, backgroundColor: c.brand }} />
        </View>
      </View>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityLabel={open ? 'Hide the meaning' : 'Show the meaning'} style={{ flex: 1 }}>
        <Card style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md, borderWidth: 1, borderColor: open ? c.brand : c.line }}>
          <Ar size={52} style={{ textAlign: 'center', color: c.brand }}>{w.ar}</Ar>
          {w.audio ? (
            <Button kind="soft" label="Hear word" icon={<Ionicons name="volume-medium" size={18} color={c.brand} />} onPress={playWord} />
          ) : null}
          {open ? (
            <>
              {w.tr ? <T kind="muted" style={{ fontStyle: 'italic' }}>{w.tr}</T> : null}
              <T kind="title" style={{ textAlign: 'center' }}>{w.en}</T>
              {showUr && w.ur ? <Ur size={22} style={{ textAlign: 'center' }}>{w.ur}</Ur> : null}
              {w.example ? (
                <View style={{ marginTop: Spacing.md, alignSelf: 'stretch', backgroundColor: c.cardAlt, borderRadius: Radius.md, padding: Spacing.md, gap: 2 }}>
                  <Ar size={20} style={{ textAlign: 'center' }}>{w.example.ar}</Ar>
                  <T kind="muted" style={{ textAlign: 'center' }}>{w.example.en}</T>
                </View>
              ) : null}
            </>
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: Spacing.sm }}>
              <Ionicons name="hand-left-outline" size={16} color={c.textSecondary} />
              <T kind="muted">Tap the card to reveal the meaning</T>
            </View>
          )}
        </Card>
      </Pressable>
      {open ? (
        <View style={{ flexDirection: 'row', gap: Spacing.md }}>
          <Button
            kind="ghost"
            label="Again"
            textColor={c.bad}
            icon={<Ionicons name="refresh" size={18} color={c.bad} />}
            onPress={() => answer(false)}
            style={{ flex: 1, borderColor: c.bad }}
          />
          <Button
            label="I knew it"
            icon={<Ionicons name="checkmark" size={18} color={c.onBrand} />}
            onPress={() => answer(true)}
            style={{ flex: 1, backgroundColor: c.good }}
          />
        </View>
      ) : <Button kind="soft" label="Show the meaning" onPress={() => setOpen(true)} />}
    </View>
  );
}
