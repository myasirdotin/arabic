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

  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top + Spacing.lg, padding: Spacing.lg, gap: Spacing.lg, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
      <View>
        <Ar size={26} style={{ textAlign: 'left', color: c.brand }}>السَّلَامُ عَلَيْكُمْ</Ar>
        <T kind="title">Learn Arabic</T>
        <T kind="muted">Stories read aloud, word by word, in English and Urdu.</T>
      </View>

      <View style={{ flexDirection: 'row', gap: Spacing.md }}>
        <Stat icon="flame" value={String(run)} label={run === 1 ? 'day in a row' : 'days in a row'} />
        <Stat icon="book" value={`${read}/${stories.length || '–'}`} label="stories read" />
        <Stat icon="star" value={String(saved)} label="words saved" />
      </View>

      {next ? (
        <Card onPress={() => router.push(`/story/${next.id}`)} style={{ padding: 0, overflow: 'hidden' }}>
          {next.cover ? <Image source={{ uri: mediaUri(next.cover) }} style={{ width: '100%', aspectRatio: 3 / 2 }} contentFit="cover" transition={200} /> : null}
          <View style={{ padding: Spacing.lg, gap: 4 }}>
            <T kind="label">{read ? 'Next story' : 'Start here'}</T>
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
            <T kind="muted">{due ? 'A quick review keeps them in your memory.' : saved ? 'Nothing due now. Well done!' : 'Tap any word in a story and save it.'}</T>
          </View>
          <Ionicons name="chevron-forward" size={20} color={c.textSecondary} />
        </View>
      </Card>

      <View style={{ gap: Spacing.sm }}>
        <T kind="label">All stories</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.md }}>
          {stories.map((s) => (
            <Card key={s.id} onPress={() => router.push(`/story/${s.id}`)} style={{ width: 200, padding: 0, overflow: 'hidden' }}>
              {s.cover ? <Image source={{ uri: mediaUri(s.cover) }} style={{ width: '100%', height: 120 }} contentFit="cover" transition={200} /> : null}
              <View style={{ padding: Spacing.md, gap: 2 }}>
                <Ar size={18}>{s.titleAr}</Ar>
                <T kind="small" numberOfLines={1} style={{ fontWeight: '700' }}>{s.title}</T>
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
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

  function Stat({ icon, value, label }: { icon: keyof typeof Ionicons.glyphMap; value: string; label: string }) {
    return (
      <View style={{ flex: 1, backgroundColor: c.card, borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, borderColor: c.line, gap: 2 }}>
        <Ionicons name={icon} size={18} color={icon === 'flame' ? c.accent : c.brand} />
        <T kind="h2">{value}</T>
        <T kind="muted" style={{ fontSize: 12 }}>{label}</T>
      </View>
    );
  }
}
