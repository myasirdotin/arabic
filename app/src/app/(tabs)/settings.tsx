// Settings: how the app looks and how stories play. Stories keep these when opened.
import Constants from 'expo-constants';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Button, Card, Segments, T, Toggle } from '@/components/ui';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { clearMediaCache, CONTENT_BASE, mediaCacheInfo, refreshIndex } from '@/lib/content';
import { ARABIC_SIZES, setSettings, useStore, type After } from '@/lib/store';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function SettingsScreen() {
  const s = useStore((x) => x.settings);
  const [cache, setCache] = useState<{ files: number; bytes: number }>(() => mediaCacheInfo());
  const [syncMsg, setSyncMsg] = useState('');
  const [syncing, setSyncing] = useState(false);

  useFocusEffect(useCallback(() => {
    setCache(mediaCacheInfo());
  }, []));

  const syncNow = async () => {
    setSyncing(true);
    setSyncMsg('');
    const res = await refreshIndex();
    setSyncing(false);
    setSyncMsg(res.online ? `Synced ${res.index.stories.length} stories from the website.` : 'Offline right now. Showing saved stories.');
  };

  const clearCache = () => {
    clearMediaCache();
    setCache(mediaCacheInfo());
    setSyncMsg('Downloaded audio and pictures cleared. Your saved words and progress are kept.');
  };

  return (
    <ScrollView contentContainerStyle={{ padding: Spacing.lg, gap: Spacing.lg, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
      <Card style={{ gap: Spacing.md }}>
        <T kind="label">Look</T>
        <Segments value={s.theme} onChange={(theme) => setSettings({ theme })}
          options={[{ value: 'system', label: 'Phone' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
        <T kind="label">Arabic size</T>
        <Segments value={s.arabicSize} onChange={(arabicSize) => setSettings({ arabicSize })} options={ARABIC_SIZES} />
      </Card>

      <Card style={{ gap: Spacing.xs }}>
        <T kind="label">Under each sentence</T>
        <Toggle label="English" value={s.showEn} onChange={(showEn) => setSettings({ showEn })} />
        <Toggle label="Urdu" value={s.showUr} onChange={(showUr) => setSettings({ showUr })} />
        <Toggle label="Urdu voice after each sentence" hint="Reads the Urdu meaning aloud after the Arabic" value={s.urVoice} onChange={(urVoice) => setSettings({ urVoice })} />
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

      <Card style={{ gap: Spacing.md }}>
        <T kind="label">Sync & offline files</T>
        <T kind="muted">
          {cache.files ? `${cache.files} downloaded files (${formatBytes(cache.bytes)}) on this phone.` : 'No downloaded files stored yet (or running in a browser).'}
        </T>
        <View style={{ flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' }}>
          <Button kind="soft" label={syncing ? 'Syncing…' : 'Sync stories'} disabled={syncing} onPress={() => void syncNow()} style={{ flex: 1 }} />
          <Button kind="ghost" label="Clear downloads" disabled={!cache.files} onPress={clearCache} style={{ flex: 1 }} />
        </View>
        {syncMsg ? <T kind="small">{syncMsg}</T> : null}
      </Card>

      <View style={{ gap: 4, paddingHorizontal: Spacing.sm }}>
        <T kind="muted">Khadeejah Learns Arabic · version {Constants.expoConfig?.version ?? '1.0.0'}</T>
        <T kind="muted" style={{ fontSize: 12 }}>Stories from {CONTENT_BASE.replace(/^https?:\/\//, '')}</T>
      </View>
    </ScrollView>
  );
}
