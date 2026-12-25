// Practice tab: the 6 practice tools from the website — Words, Listen, Speak, Level test, Verb quiz, and Final test.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { Button, Card, Chip, T } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { PRACTICE_DATA } from '@/lib/course';
import { dueWords, useStore } from '@/lib/store';

export default function PracticeScreen() {
  const c = useTheme();
  const words = useStore((s) => s.words);
  const levelResult = useStore((s) => s.levelResult);
  const finalLesson = useStore((s) => s.lessonsDone[20]);
  const due = dueWords(words).length;
  const saved = Object.keys(words).length;
  const known = Object.values(words).filter((w) => w.box >= 1).length;

  return (
    <ScrollView contentContainerStyle={{ padding: Spacing.lg, gap: Spacing.md, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
      <Card style={{ gap: Spacing.sm, backgroundColor: c.brandSoft, borderColor: c.line, borderWidth: 1 }}>
        <T kind="h2">Seven ways to practise</T>
        <T kind="muted">Use what you read in the 20 grammar lessons and 13 stories — all working offline right on your phone.</T>
        {due ? (
          <Button label={`Review ${due} due word${due === 1 ? '' : 's'}`} icon={<Ionicons name="layers" size={18} color={c.onBrand} />} onPress={() => router.push('/review')} style={{ marginTop: 4 }} />
        ) : null}
      </Card>

      <ToolCard
        icon="airplane"
        title="Umrah & Hajj Phrasebook"
        meta="131 phrases · 7 topics"
        desc="Airport, hotel, Umrah, Madinah, restaurant, help, and phone/money phrases with audio, search, and a full-screen card to show someone."
        onPress={() => router.push('/phrasebook')}
      />
      <ToolCard
        icon="layers"
        title="Words"
        meta={`${saved} saved · ${known} known`}
        desc="Saved vocabulary with recorded audio, Urdu meanings, and spaced repetition flip cards."
        badge={due ? `${due} due` : undefined}
        badgeTone="accent"
        onPress={() => router.push('/words')}
      />
      <ToolCard
        icon="headset"
        title="Listen"
        meta={`${PRACTICE_DATA.listen.length} dialogues`}
        desc="Recorded conversations in clear standard Arabic with collapsible transcripts and questions."
        onPress={() => router.push('/listen')}
      />
      <ToolCard
        icon="mic"
        title="Speak"
        meta="30 prompts · 3 levels"
        desc="Beginner, elementary, and intermediate speaking drills with record-and-compare playback."
        onPress={() => router.push('/speak')}
      />
      <ToolCard
        icon="compass"
        title="Level test"
        meta="6 sections · 30 questions"
        desc={levelResult ? `Last result: ${levelResult.label} (${levelResult.score}/${levelResult.total}) · Start at Lesson ${levelResult.start}` : 'Finds your starting lesson across reading, vocabulary, verbs, sentences, translation and listening.'}
        badge={levelResult ? levelResult.label : undefined}
        badgeTone="good"
        onPress={() => router.push('/level-test')}
      />
      <ToolCard
        icon="flash"
        title="Verb & noun quiz"
        meta={`${PRACTICE_DATA.verbs.length} verbs · ${PRACTICE_DATA.nouns.length} nouns`}
        desc="Drill past, present, and command verb forms (with weak-verb rules) plus noun case endings."
        onPress={() => router.push('/verb-quiz')}
      />
      <ToolCard
        icon="trophy"
        title="Final review test"
        meta="Lesson 20 · 36 questions"
        desc="One complete test covering all twenty grammar lessons, with explanations for every answer."
        badge={finalLesson?.quizBest !== undefined && finalLesson.quizOf ? `${finalLesson.quizBest}/${finalLesson.quizOf}` : undefined}
        badgeTone="good"
        onPress={() => router.push('/lesson/20')}
      />

      <View style={{ height: Spacing.xl }} />
    </ScrollView>
  );

  function ToolCard({ icon, title, meta, desc, badge, badgeTone, onPress }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    meta: string;
    desc: string;
    badge?: string;
    badgeTone?: 'soft' | 'good' | 'accent';
    onPress: () => void;
  }) {
    return (
      <Card onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
        <View style={{ width: 50, height: 50, borderRadius: Radius.md, backgroundColor: c.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={24} color={c.brand} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' }}>
            <T kind="h2" style={{ fontSize: 17 }}>{title}</T>
            {badge ? <Chip label={badge} tone={badgeTone} /> : null}
          </View>
          <T kind="small" style={{ color: c.brand, fontWeight: '700' }}>{meta}</T>
          <T kind="muted" style={{ fontSize: 13 }}>{desc}</T>
        </View>
        <Ionicons name="chevron-forward" size={20} color={c.textSecondary} />
      </Card>
    );
  }
}
