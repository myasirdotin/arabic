// Every story setting in one sheet, opened from the ⚙ next to the play button.
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Segments, T, Toggle } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { ARABIC_SIZES, setSettings, useStore, type After } from '@/lib/store';

export function StorySettings({ open, onClose, onSpeed, hasUrdu }: { open: boolean; onClose: () => void; onSpeed?: () => void; hasUrdu?: boolean }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const s = useStore((x) => x.settings);
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' }} onPress={onClose} accessibilityLabel="Close settings" />
      <View style={{ backgroundColor: c.card, borderTopLeftRadius: Radius.lg, borderTopRightRadius: Radius.lg, maxHeight: '85%', paddingBottom: insets.bottom + Spacing.md }}>
        <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: c.line, marginTop: 10 }} />
        <ScrollView contentContainerStyle={{ padding: Spacing.xl, gap: Spacing.md }}>
          <T kind="h2">Story settings</T>

          <T kind="label">Repeat each sentence</T>
          <Segments value={s.rep} onChange={(rep) => setSettings({ rep })}
            options={[{ value: 1, label: 'Once' }, { value: 2, label: '2×' }, { value: 3, label: '3×' }, { value: 5, label: '5×' }, { value: 0, label: '∞' }]} />

          <T kind="label">After each sentence</T>
          <Segments<After> value={s.after} onChange={(after) => setSettings({ after })}
            options={[{ value: 'go', label: 'Go on' }, { value: 'gap', label: 'Wait, I say it' }, { value: 'stop', label: 'Stop' }]} />

          <T kind="label">Speed</T>
          <Segments value={s.slow ? 'slow' : 'normal'} onChange={(v) => { setSettings({ slow: v === 'slow' }); onSpeed?.(); }}
            options={[{ value: 'normal', label: 'Normal' }, { value: 'slow', label: 'Slow' }]} />

          <T kind="label">Show</T>
          <View>
            <Toggle label="English translation" value={s.showEn} onChange={(showEn) => setSettings({ showEn })} />
            <Toggle label="Urdu translation · اردو" value={s.showUr} onChange={(showUr) => setSettings({ showUr })} />
            {hasUrdu !== false ? (
              <Toggle label="Urdu voice after each sentence" hint="Reads the Urdu meaning aloud after the Arabic" value={s.urVoice} onChange={(urVoice) => setSettings({ urVoice })} />
            ) : null}
            <Toggle label="Meaning under every word" value={s.showWords} onChange={(showWords) => setSettings({ showWords })} />
            <Toggle label="Light up each word as it is read" value={s.karaoke} onChange={(karaoke) => setSettings({ karaoke })} />
          </View>
          <T kind="muted">Turn off both translations to read the Arabic on its own. Tap any word for its meaning.</T>

          <T kind="label">Arabic size</T>
          <Segments value={s.arabicSize} onChange={(arabicSize) => setSettings({ arabicSize })} options={ARABIC_SIZES} />

          <Button label="Done" onPress={onClose} style={{ marginTop: Spacing.sm }} />
        </ScrollView>
      </View>
    </Modal>
  );
}
