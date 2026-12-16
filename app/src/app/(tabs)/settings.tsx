// Settings: how the app looks and how stories play. Stories keep these when opened.
import Constants from 'expo-constants';
import { ScrollView, View } from 'react-native';

import { Card, Segments, T, Toggle } from '@/components/ui';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { CONTENT_BASE } from '@/lib/content';
import { setSettings, useStore, type After } from '@/lib/store';

export default function SettingsScreen() {
  const s = useStore((x) => x.settings);
  return (
    <ScrollView contentContainerStyle={{ padding: Spacing.lg, gap: Spacing.lg, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
      <Card style={{ gap: Spacing.md }}>
        <T kind="label">Look</T>
        <Segments value={s.theme} onChange={(theme) => setSettings({ theme })}
          options={[{ value: 'system', label: 'Phone' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
        <T kind="label">Arabic size</T>
        <Segments value={s.arabicSize} onChange={(arabicSize) => setSettings({ arabicSize })}
          options={[{ value: 0.85, label: 'Small' }, { value: 1, label: 'Normal' }, { value: 1.2, label: 'Large' }, { value: 1.45, label: 'Huge' }]} />
      </Card>

      <Card style={{ gap: Spacing.xs }}>
        <T kind="label">Under each sentence</T>
        <Toggle label="English" value={s.showEn} onChange={(showEn) => setSettings({ showEn })} />
        <Toggle label="Urdu" value={s.showUr} onChange={(showUr) => setSettings({ showUr })} />
        <Toggle label="Meaning under every word" value={s.showWords} onChange={(showWords) => setSettings({ showWords })} />
        <Toggle label="Light up each word as it is read" value={s.karaoke} onChange={(karaoke) => setSettings({ karaoke })} />
      </Card>

      <Card style={{ gap: Spacing.md }}>
        <T kind="label">Playing a story</T>
        <T kind="small">Repeat each sentence</T>
        <Segments value={s.rep} onChange={(rep) => setSettings({ rep })}
          options={[{ value: 1, label: 'Once' }, { value: 2, label: '2×' }, { value: 3, label: '3×' }, { value: 5, label: '5×' }, { value: 0, label: '∞' }]} />
        <T kind="small">After each sentence</T>
        <Segments<After> value={s.after} onChange={(after) => setSettings({ after })}
          options={[{ value: 'go', label: 'Go on' }, { value: 'gap', label: 'Wait, I say it' }, { value: 'stop', label: 'Stop' }]} />
        <Toggle label="Slower reading" value={s.slow} onChange={(slow) => setSettings({ slow })} />
      </Card>

      <View style={{ gap: 4, paddingHorizontal: Spacing.sm }}>
        <T kind="muted">Khadeejah Learns Arabic · version {Constants.expoConfig?.version ?? '1.0.0'}</T>
        <T kind="muted" style={{ fontSize: 12 }}>Stories from {CONTENT_BASE.replace(/^https?:\/\//, '')}</T>
      </View>
    </ScrollView>
  );
}
