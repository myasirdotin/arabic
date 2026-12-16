// Review the saved words that are due: see the Arabic, think of the meaning, turn the card, then say whether
// you knew it. Known words come back later and later; missed ones come back soon.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Ar, Button, Card, T, Ur } from '@/components/ui';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dueWords, getState, reviewWord, useStore, type SavedWord } from '@/lib/store';

export default function Review() {
  const c = useTheme();
  const showUr = useStore((s) => s.settings.showUr);
  // the list is fixed when the review starts, so a word answered wrong does not jump straight back
  const [queue] = useState<SavedWord[]>(() => dueWords(getState().words).slice(0, 20));
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [knew, setKnew] = useState(0);

  if (!queue.length || i >= queue.length) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: Spacing.lg, backgroundColor: c.background }}>
        <Ionicons name="checkmark-done-circle" size={64} color={c.good} />
        <T kind="h2" style={{ textAlign: 'center' }}>{queue.length ? `Done! You knew ${knew} of ${queue.length}.` : 'Nothing to review right now.'}</T>
        <T kind="muted" style={{ textAlign: 'center' }}>{queue.length ? 'Alhamdulillah. The words will come back when it is time to see them again.' : 'Save words from the stories, and they will come here when it is time to practise them.'}</T>
        <Button label="Close" onPress={() => router.back()} />
      </View>
    );
  }

  const w = queue[i];
  const answer = (k: boolean) => { reviewWord(w.ar, k); if (k) setKnew((n) => n + 1); setOpen(false); setI(i + 1); };
  return (
    <View style={{ flex: 1, padding: Spacing.lg, gap: Spacing.lg, backgroundColor: c.background, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
      <T kind="label">{i + 1} of {queue.length}</T>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel="Show the meaning" style={{ flex: 1 }}>
        <Card style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md }}>
          <Ar size={48} style={{ textAlign: 'center', color: c.brand }}>{w.ar}</Ar>
          {open ? (
            <>
              {w.tr ? <T kind="muted" style={{ fontStyle: 'italic' }}>{w.tr}</T> : null}
              <T kind="title" style={{ textAlign: 'center' }}>{w.en}</T>
              {showUr && w.ur ? <Ur size={22} style={{ textAlign: 'center' }}>{w.ur}</Ur> : null}
              {w.example ? (
                <View style={{ marginTop: Spacing.md, alignSelf: 'stretch', gap: 2 }}>
                  <Ar size={20} style={{ textAlign: 'center' }}>{w.example.ar}</Ar>
                  <T kind="muted" style={{ textAlign: 'center' }}>{w.example.en}</T>
                </View>
              ) : null}
            </>
          ) : <T kind="muted">What does it mean? Tap to see.</T>}
        </Card>
      </Pressable>
      {open ? (
        <View style={{ flexDirection: 'row', gap: Spacing.md }}>
          <Button kind="ghost" label="Again" icon={<Ionicons name="refresh" size={18} color={c.brand} />} onPress={() => answer(false)} style={{ flex: 1 }} />
          <Button label="I knew it" icon={<Ionicons name="checkmark" size={18} color={c.onBrand} />} onPress={() => answer(true)} style={{ flex: 1 }} />
        </View>
      ) : <Button kind="soft" label="Show the meaning" onPress={() => setOpen(true)} />}
    </View>
  );
}
