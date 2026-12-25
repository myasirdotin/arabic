// All stories, with what each holds, the learner's best score and whether it is saved for offline use.
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, View } from 'react-native';

import { Ar, Card, Chip, Segments, T } from '@/components/ui';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isStoryOffline, mediaUri, saveStoryOffline } from '@/lib/content';
import { useStore } from '@/lib/store';
import { useIndex } from '@/lib/use-content';

type StoryFilter = 'all' | 'classic' | 'pilgrim' | 'easy' | 'medium';

export default function Stories() {
  const c = useTheme();
  const { index, online, refreshing, refresh } = useIndex();
  const progress = useStore((s) => s.progress);
  const [filter, setFilter] = useState<StoryFilter>('all');
  const [saving, setSaving] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [, bump] = useState(0);

  const stories = useMemo(() => {
    const all = index?.stories ?? [];
    return all.filter((s) => {
      if (filter === 'classic') return s.id <= 6;
      if (filter === 'pilgrim') return s.id >= 7;
      if (filter === 'easy') return s.level.toLowerCase() === 'easy';
      if (filter === 'medium') return s.level.toLowerCase() === 'medium';
      return true;
    });
  }, [index, filter]);

  return (
    <FlatList
      data={stories}
      keyExtractor={(s) => String(s.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.brand} />}
      contentContainerStyle={{ padding: Spacing.lg, gap: Spacing.lg, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}
      ListHeaderComponent={
        <View style={{ gap: Spacing.md }}>
          {online === false ? <T kind="muted">You are offline. Saved stories still work.</T> : null}
          <Segments<StoryFilter>
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All' },
              { value: 'classic', label: 'Classic' },
              { value: 'pilgrim', label: 'Umrah' },
              { value: 'easy', label: 'Easy' },
              { value: 'medium', label: 'Medium' },
            ]}
          />
        </View>
      }
      ListEmptyComponent={
        <View style={{ alignItems: 'center', paddingTop: Spacing.xxl }}>
          <T kind="muted">No stories match this filter yet.</T>
        </View>
      }
      renderItem={({ item: s }) => {
        const p = progress[s.id];
        const offline = isStoryOffline(s.files);
        const err = errors[s.id];
        return (
          <Card onPress={() => router.push(`/story/${s.id}`)} style={{ padding: 0, overflow: 'hidden' }}>
            {s.cover ? <Image source={{ uri: mediaUri(s.cover) }} style={{ width: '100%', aspectRatio: 2 }} contentFit="cover" transition={200} /> : null}
            <View style={{ padding: Spacing.lg, gap: 5 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
                <T kind="label" style={{ flex: 1 }}>Story {s.id}{s.id >= 7 ? ' · Travel' : ''}</T>
                <Chip label={s.free ? 'Free' : 'Free preview'} />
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
                  onPress={async () => {
                    setSaving(s.id);
                    setErrors((prev) => { const next = { ...prev }; delete next[s.id]; return next; });
                    try {
                      await saveStoryOffline(s.id, s.files);
                    } catch (e) {
                      const msg = e instanceof Error ? e.message : 'Download failed. Check your connection and try again.';
                      setErrors((prev) => ({ ...prev, [s.id]: msg }));
                    }
                    setSaving(null);
                    bump((n) => n + 1);
                  }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6, padding: 8 }}>
                  {saving === s.id ? <ActivityIndicator color={c.brand} /> : <Ionicons name={offline ? 'checkmark-circle' : 'cloud-download-outline'} size={20} color={c.brand} />}
                  <T kind="small" style={{ color: c.brand }}>{offline ? 'Offline' : 'Save offline'}</T>
                </Pressable>
              </View>
              {err ? <T kind="small" style={{ color: c.bad }}>{err}</T> : null}
            </View>
          </Card>
        );
      }}
    />
  );
}
