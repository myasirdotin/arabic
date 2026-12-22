// Home: a greeting, the learner's streak, the next story to read and the words waiting for review.
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ar, Button, Card, Chip, T } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { mediaUri } from '@/lib/content';
import { dueWords, streak, useStore } from '@/lib/store';
import { useIndex } from '@/lib/use-content';

export default function Home() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { index } = useIndex();
  const progress = useStore((s) => s.progress);
  const days = useStore((s) => s.days);
  const saved = useStore((s) => Object.keys(s.words).length);
  const due = useStore((s) => dueWords(s.words).length);
  const stories = index?.stories ?? [];
  const next = stories.find((s) => !progress[s.id]) ?? stories[0];
  const read = stories.filter((s) => progress[s.id]).length;
  const run = streak(days);
  const progressPct = `${stories.length ? Math.round((read / stories.length) * 100) : 0}%` as const;

  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top + Spacing.lg, padding: Spacing.lg, gap: Spacing.lg, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
      <View style={{ backgroundColor: c.brandSoft, borderRadius: Radius.lg, padding: Spacing.lg, borderWidth: 1, borderColor: c.line, gap: Spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm }}>
          <View style={{ flex: 1 }}>
            <T kind="title">Learn Arabic</T>
            <T kind="muted">Stories read aloud, word by word.</T>
          </View>
          <Ar size={24} style={{ color: c.brand }}>السَّلَامُ عَلَيْكُمْ</Ar>
        </View>
        {stories.length ? (
          <View style={{ gap: 6, marginTop: 2 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T kind="small" style={{ color: c.brand, fontWeight: '700' }}>Course progress</T>
              <T kind="small" style={{ color: c.textSecondary }}>{read} of {stories.length} stories</T>
            </View>
            <View style={{ height: 7, borderRadius: 4, backgroundColor: c.card, overflow: 'hidden' }}>
              <View style={{ height: 7, width: progressPct, borderRadius: 4, backgroundColor: c.brand }} />
            </View>
          </View>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', gap: Spacing.md }}>
        <Stat icon="flame" tint={c.accent} value={String(run)} label={run === 1 ? 'day streak' : 'day streak'} />
        <Stat icon="book" tint={c.brand} value={`${read}/${stories.length || '–'}`} label="stories read" />
        <Stat icon="star" tint={c.good} value={String(saved)} label="words saved" />
      </View>

      {next ? (
        <Card onPress={() => router.push(`/story/${next.id}`)} style={{ padding: 0, overflow: 'hidden' }}>
          {next.cover ? <Image source={{ uri: mediaUri(next.cover) }} style={{ width: '100%', aspectRatio: 3 / 2 }} contentFit="cover" transition={200} /> : null}
          <View style={{ padding: Spacing.lg, gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' }}>
              <T kind="label" style={{ flex: 1 }}>{read ? 'Continue reading' : 'Start here'}</T>
              <Chip label={next.level} />
              <T kind="small" style={{ color: c.textSecondary }}>{Math.max(1, Math.round(next.seconds / 60))} min</T>
            </View>
            <Ar size={26}>{next.titleAr}</Ar>
            <T kind="h2">{next.title}</T>
            <T kind="muted">{next.teaser}</T>
            <Button label="Read and listen" icon={<Ionicons name="play" size={18} color={c.onBrand} />} onPress={() => router.push(`/story/${next.id}`)} style={{ marginTop: Spacing.sm }} />
          </View>
        </Card>
      ) : null}

      <Card onPress={due ? () => router.push('/review') : () => router.push('/words')}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="layers" size={24} color={c.brand} />
          </View>
          <View style={{ flex: 1 }}>
            <T kind="h2">{due ? `${due} word${due === 1 ? '' : 's'} to review` : 'My words'}</T>
            <T kind="muted">{due ? 'A quick review keeps them fresh.' : saved ? 'All caught up. Well done!' : 'Tap any word in a story to save it.'}</T>
          </View>
          <Ionicons name="chevron-forward" size={20} color={c.textSecondary} />
        </View>
      </Card>

      <View style={{ gap: Spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T kind="label">All stories</T>
          <T kind="small" style={{ color: c.brand, fontWeight: '700' }} numberOfLines={1}>{stories.length ? `${stories.length} stories` : ''}</T>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.md }}>
          {stories.map((s) => (
            <Card key={s.id} onPress={() => router.push(`/story/${s.id}`)} style={{ width: 210, padding: 0, overflow: 'hidden' }}>
              {s.cover ? <Image source={{ uri: mediaUri(s.cover) }} style={{ width: '100%', height: 122 }} contentFit="cover" transition={200} /> : null}
              <View style={{ padding: Spacing.md, gap: 4 }}>
                <Ar size={18}>{s.titleAr}</Ar>
                <T kind="small" numberOfLines={1} style={{ fontWeight: '700' }}>{s.title}</T>
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                  <Chip label={s.level} />
                  {progress[s.id] ? <Chip label={`✓ ${progress[s.id].best}/${progress[s.id].of}`} tone="good" /> : null}
                </View>
              </View>
            </Card>
          ))}
        </ScrollView>
      </View>
      <View style={{ height: Spacing.xl }} />
    </ScrollView>
  );

  function Stat({ icon, tint, value, label }: { icon: keyof typeof Ionicons.glyphMap; tint: string; value: string; label: string }) {
    return (
      <View style={{ flex: 1, backgroundColor: c.card, borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, borderColor: c.line, gap: 6 }}>
        <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={17} color={tint} />
        </View>
        <View>
          <T kind="h2">{value}</T>
          <T kind="muted" style={{ fontSize: 12 }}>{label}</T>
        </View>
      </View>
    );
  }
}
