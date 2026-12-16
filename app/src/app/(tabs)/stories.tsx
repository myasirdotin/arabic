// All stories, with what each holds, the learner's best score and whether it is saved for offline use.
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, View } from 'react-native';

import { Ar, Card, Chip, T } from '@/components/ui';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isStoryOffline, mediaUri, saveStoryOffline } from '@/lib/content';
import { useStore } from '@/lib/store';
import { useIndex } from '@/lib/use-content';

export default function Stories() {
  const c = useTheme();
  const { index, online, refreshing, refresh } = useIndex();
  const progress = useStore((s) => s.progress);
  const [saving, setSaving] = useState<number | null>(null);
  const [, bump] = useState(0);

  return (
    <FlatList
      data={index?.stories ?? []}
      keyExtractor={(s) => String(s.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.brand} />}
      contentContainerStyle={{ padding: Spacing.lg, gap: Spacing.lg, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}
      ListHeaderComponent={online === false ? <T kind="muted">You are offline. Saved stories still work.</T> : undefined}
      renderItem={({ item: s }) => {
        const p = progress[s.id];
        const offline = isStoryOffline(s.files);
        return (
          <Card onPress={() => router.push(`/story/${s.id}`)} style={{ padding: 0, overflow: 'hidden' }}>
            {s.cover ? <Image source={{ uri: mediaUri(s.cover) }} style={{ width: '100%', aspectRatio: 2 }} contentFit="cover" transition={200} /> : null}
            <View style={{ padding: Spacing.lg, gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
                <T kind="label" style={{ flex: 1 }}>Story {s.id}</T>
                {s.free ? <Chip label="Free" /> : <Chip label="Premium" tone="accent" />}
              </View>
              <Ar size={26}>{s.titleAr}</Ar>
              <T kind="h2">{s.title}</T>
              <T kind="muted">{s.teaser}</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.sm, flexWrap: 'wrap' }}>
                <Chip label={s.level} />
                <T kind="muted" style={{ fontSize: 13 }}>{s.lines} sentences · {Math.max(1, Math.round(s.seconds / 60))} min · {s.questions} questions</T>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: Spacing.sm }}>
                {p ? <Chip label={`✓ Read · quiz ${p.best}/${p.of}`} tone="good" /> : <View />}
                <View style={{ flex: 1 }} />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={offline ? 'Saved for offline use' : 'Save for offline use'}
                  disabled={offline || saving === s.id}
                  onPress={async () => { setSaving(s.id); await saveStoryOffline(s.id, s.files).catch(() => {}); setSaving(null); bump((n) => n + 1); }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6, padding: 8 }}>
                  {saving === s.id ? <ActivityIndicator color={c.brand} /> : <Ionicons name={offline ? 'checkmark-circle' : 'cloud-download-outline'} size={20} color={c.brand} />}
                  <T kind="small" style={{ color: c.brand }}>{offline ? 'Offline' : 'Save offline'}</T>
                </Pressable>
              </View>
            </View>
          </Card>
        );
      }}
    />
  );
}
