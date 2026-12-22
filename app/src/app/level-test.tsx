// Native Placement / Level test: 6 sections (including Listening audio) that find the learner's starting lesson.
import { Ionicons } from '@expo/vector-icons';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { QuizBlock } from '@/components/rich-text';
import { Ar, Button, Card, Chip, T } from '@/components/ui';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { mediaUri } from '@/lib/content';
import { getLesson, PRACTICE_DATA } from '@/lib/course';
import { saveLevelResult, useStore } from '@/lib/store';

export default function LevelTestScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const saved = useStore((s) => s.levelResult);
  const [step, setStep] = useState(0); // 0 = intro, 1..6 = sections, 7 = result
  const [scores, setScores] = useState<Record<string, { score: number; total: number }>>({});
  const playerRef = useRef<AudioPlayer | null>(null);

  const sections = PRACTICE_DATA.levelTest.sections;
  const active = step >= 1 && step <= sections.length ? sections[step - 1] : null;

  useEffect(() => () => { playerRef.current?.remove(); playerRef.current = null; }, []);

  const playAudio = (path: string) => {
    playerRef.current?.remove();
    const p = createAudioPlayer({ uri: mediaUri(path) });
    playerRef.current = p;
    p.play();
  };

  const finish = (allScores: Record<string, { score: number; total: number }>) => {
    let score = 0;
    let total = 0;
    for (const v of Object.values(allScores)) { score += v.score; total += v.total; }
    const pct = total ? score / total : 0;
    let level = 'beginner'; let label = 'Beginner'; let start = 1;
    if (pct >= 0.82) { level = 'advanced'; label = 'Advanced'; start = 17; }
    else if (pct >= 0.6) { level = 'intermediate'; label = 'Intermediate'; start = 11; }
    else if (pct >= 0.35) { level = 'elementary'; label = 'Elementary'; start = 6; }
    const weak = Object.keys(allScores).filter((k) => allScores[k].total > 0 && allScores[k].score / allScores[k].total < 0.6);
    if (weak.includes('reading')) start = 1;
    else if (weak.includes('structure')) start = Math.min(start, 6);
    else if (weak.includes('verbs')) start = Math.min(start, 10);
    saveLevelResult({ level, label, start, score, total, weak });
    setStep(sections.length + 1);
  };

  if (step === 0) {
    const startLesson = saved ? getLesson(saved.start) : null;
    return (
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Math.max(insets.bottom, Spacing.xl), gap: Spacing.md, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
        <Card style={{ gap: Spacing.sm, backgroundColor: c.brandSoft, borderColor: c.line, borderWidth: 1 }}>
          <T kind="title">Find your starting level</T>
          <T kind="muted">Six short sections (30 questions total). At the end you get your level, areas to focus on, and the lesson to start from.</T>
          <Button label={saved ? 'Take the test again →' : 'Start the test →'} onPress={() => { setScores({}); setStep(1); }} style={{ marginTop: Spacing.xs }} />
        </Card>
        {saved && startLesson ? (
          <Card style={{ gap: Spacing.sm }}>
            <T kind="label">Your last result · {saved.date}</T>
            <T kind="h2">{saved.label} · {saved.score} / {saved.total}</T>
            <T kind="muted">Recommended start: Lesson {saved.start} · {startLesson.title}</T>
            <Button kind="soft" label={`Go to Lesson ${saved.start} →`} onPress={() => router.replace(`/lesson/${saved.start}`)} />
          </Card>
        ) : null}
        <T kind="label">Sections</T>
        {sections.map((s, i) => (
          <Card key={s.key} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md }}>
            <Chip label={`${i + 1}`} />
            <T kind="h2" style={{ fontSize: 16, flex: 1 }}>{s.name}</T>
            <T kind="muted">{s.questions.length} Qs</T>
          </Card>
        ))}
      </ScrollView>
    );
  }

  if (active) {
    const doneThis = scores[active.key] !== undefined;
    const isLast = step === sections.length;
    return (
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Math.max(insets.bottom, Spacing.xl), gap: Spacing.md, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
        <T kind="label">Section {step} of {sections.length} · {active.name}</T>
        {active.key === 'listening' ? (
          <Card style={{ gap: Spacing.sm }}>
            <T kind="label">Listening clips</T>
            <T kind="muted">Tap each clip to hear it before answering the questions below.</T>
            {PRACTICE_DATA.levelTest.dialogues.map((d, i) => (
              <Button key={i} kind="soft" label={`Clip ${i + 1} (${d.who})`} icon={<Ionicons name="volume-high" size={18} color={c.brand} />} onPress={() => playAudio(d.audio)} style={{ alignSelf: 'flex-start' }} />
            ))}
          </Card>
        ) : null}

        <QuizBlock
          key={active.key}
          questions={active.questions}
          onComplete={(score, total) => setScores((prev) => ({ ...prev, [active.key]: { score, total } }))}
        />

        {doneThis ? (
          <Button
            label={isLast ? 'See my level →' : `Next: ${sections[step].name} →`}
            onPress={() => { if (isLast) finish(scores); else setStep(step + 1); }}
          />
        ) : null}
      </ScrollView>
    );
  }

  // Result screen
  const res = saved;
  const startLesson = res ? getLesson(res.start) : null;
  return (
    <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Math.max(insets.bottom, Spacing.xl), gap: Spacing.md, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
      <Card style={{ gap: Spacing.sm, alignItems: 'center', paddingVertical: Spacing.xl, backgroundColor: c.brandSoft, borderColor: c.brand, borderWidth: 1 }}>
        <Ionicons name="compass" size={56} color={c.brand} />
        <T kind="label">Your result</T>
        <T kind="title">{res?.label ?? 'Complete'} · {res?.score ?? 0}/{res?.total ?? 30}</T>
        {startLesson ? <Ar size={24} style={{ color: c.brand }}>{startLesson.ar}</Ar> : null}
        <T style={{ textAlign: 'center' }}>Start at <T style={{ fontWeight: '700' }}>Lesson {res?.start ?? 1}: {startLesson?.title ?? 'Nouns'}</T></T>
      </Card>

      {res?.weak?.length ? (
        <Card style={{ gap: Spacing.sm }}>
          <T kind="label">What to focus on</T>
          {res.weak.map((k) => (
            <T key={k} kind="muted">• {PRACTICE_DATA.levelTest.advice[k] ?? k}</T>
          ))}
        </Card>
      ) : null}

      <Button label={`Go to Lesson ${res?.start ?? 1} →`} onPress={() => router.replace(`/lesson/${res?.start ?? 1}`)} />
      <Button kind="soft" label="Read a story" onPress={() => router.replace('/stories')} />
    </ScrollView>
  );
}
