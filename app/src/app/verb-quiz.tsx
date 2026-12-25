// Native Verb Conjugation & Noun Case Quiz (uses the full 52-verb bank from PR #8 plus noun cases).
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ar, Button, Card, Chip, Segments, T, Ur } from '@/components/ui';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { PRACTICE_DATA } from '@/lib/course';
import { markPractised, useStore } from '@/lib/store';

type Mode = 'mixed' | 'verbs' | 'imperative' | 'nouns';

type DrillQ = {
  kind: 'verb' | 'noun';
  prompt: string;
  base: string;
  en: string;
  ur: string;
  meta: string;
  rule?: string;
  answer: string;
  options: string[];
};

const TYPE_LABEL: Record<string, string> = {
  sound: 'Sound verb',
  hollow_waw: 'Hollow verb',
  hamzated_first: 'Hamzah-initial',
  hamzated_last: 'Hamzah-final',
  assimilated: 'و-initial verb',
};

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function buildPool(mode: Mode): DrillQ[] {
  const qs: DrillQ[] = [];
  const pronouns = PRACTICE_DATA.pronouns ?? [];
  const rules = PRACTICE_DATA.verbRules ?? {};

  if (mode === 'verbs' || mode === 'imperative' || mode === 'mixed') {
    const tenses: ('past' | 'present' | 'imperative')[] =
      mode === 'imperative' ? ['imperative'] : mode === 'verbs' ? ['past', 'present', 'imperative'] : ['past', 'present'];

    for (const v of PRACTICE_DATA.verbs) {
      const tenseVals: string[] = [];
      for (const t of ['past', 'present', 'imperative'] as const) {
        for (const f of v[t] ?? []) if (f) tenseVals.push(f);
      }
      const uniqueVals = [...new Set(tenseVals)];
      const ruleText = v.rule || (v.type !== 'sound' ? rules[v.type] : undefined);

      for (const t of tenses) {
        const arr = v[t] ?? [];
        const label = t === 'past' ? 'Past (الْمَاضِي)' : t === 'present' ? 'Present (الْمُضَارِعُ)' : 'Command (الْأَمْرُ)';
        arr.forEach((form, i) => {
          if (!form) return;
          const distractors = shuffle(uniqueVals.filter((x) => x !== form)).slice(0, 3);
          if (distractors.length < 3) return;
          qs.push({
            kind: 'verb',
            prompt: `${label} · ${pronouns[i] ?? ''}`,
            base: v.arabic,
            en: v.meaning_en,
            ur: v.meaning_ur,
            meta: `Root ${v.root} · ${TYPE_LABEL[v.type] ?? v.type}`,
            rule: ruleText,
            answer: form,
            options: shuffle([form, ...distractors]),
          });
        });
      }
    }
  }

  if (mode === 'nouns' || mode === 'mixed') {
    for (const n of PRACTICE_DATA.nouns) {
      const forms: { label: string; value: string }[] = [];
      for (const [num, cases] of Object.entries(n.conjugations)) {
        for (const [cs, ar] of Object.entries(cases)) {
          const pretty = cs === 'nominative' ? 'raf‘ (nominative)' : cs === 'accusative' ? 'naṣb (accusative)' : 'jarr (genitive)';
          forms.push({ label: `${num} · ${pretty}`, value: ar });
        }
      }
      const uniqueVals = [...new Set(forms.map((f) => f.value))];
      for (const f of forms) {
        const distractors = shuffle(uniqueVals.filter((x) => x !== f.value)).slice(0, 3);
        if (distractors.length < 3) continue;
        qs.push({
          kind: 'noun',
          prompt: `Choose the ${f.label} form`,
          base: n.arabic,
          en: n.translation.en,
          ur: n.translation.ur,
          meta: n.gender,
          answer: f.value,
          options: shuffle([f.value, ...distractors]),
        });
      }
    }
  }

  return shuffle(qs);
}

export default function VerbQuizScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const showUr = useStore((s) => s.settings.showUr);
  const [mode, setMode] = useState<Mode>('verbs');
  const [round, setRound] = useState(0);
  const pool = useMemo(() => buildPool(mode), [mode, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [run, setRun] = useState(0);

  const q = pool[idx % Math.max(1, pool.length)];

  const reset = (nextMode: Mode) => {
    setMode(nextMode);
    setRound((r) => r + 1);
    setIdx(0);
    setPicked(null);
    setCorrect(0);
    setAnswered(0);
    setRun(0);
  };

  const choose = (opt: string) => {
    if (picked !== null || !q) return;
    setPicked(opt);
    const ok = opt === q.answer;
    setAnswered((a) => a + 1);
    if (ok) { setCorrect((n) => n + 1); setRun((r) => r + 1); }
    else setRun(0);
    markPractised();
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
    }
  };

  const next = () => {
    setPicked(null);
    setIdx((i) => i + 1);
  };

  if (!q) return null;
  const isRight = picked !== null && picked === q.answer;

  return (
    <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Math.max(insets.bottom, Spacing.xl), gap: Spacing.lg, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
      <Segments<Mode>
        value={mode}
        onChange={reset}
        options={[
          { value: 'verbs', label: `Verbs (${PRACTICE_DATA.verbs.length})` },
          { value: 'imperative', label: 'Command' },
          { value: 'nouns', label: 'Nouns' },
          { value: 'mixed', label: 'Mixed' },
        ]}
      />

      <View style={{ flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' }}>
        <Chip label={`Score ${correct}/${answered}`} tone="soft" />
        <Chip label={`Streak ${run}`} tone={run >= 3 ? 'good' : 'accent'} />
      </View>

      <Card style={{ gap: Spacing.sm, alignItems: 'center', paddingVertical: Spacing.xl }}>
        <Chip label={q.kind === 'verb' ? q.meta : `Noun case · ${q.meta}`} />
        <Ar size={44} style={{ color: c.brand, textAlign: 'center' }}>{q.base}</Ar>
        <T kind="h2" style={{ textAlign: 'center' }}>{q.en}</T>
        {showUr ? <Ur size={18} style={{ textAlign: 'center' }}>{q.ur}</Ur> : null}
        <View style={{ marginTop: Spacing.sm, backgroundColor: c.cardAlt, borderRadius: Radius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm }}>
          <T style={{ fontFamily: Fonts.uiBold, textAlign: 'center' }}>{q.prompt}</T>
        </View>
      </Card>

      <View style={{ gap: Spacing.sm }}>
        {q.options.map((opt, i) => {
          const isAns = opt === q.answer;
          const show = picked !== null;
          const bg = show && isAns ? c.good : show && opt === picked ? c.bad : c.card;
          const fg = show && (isAns || opt === picked) ? '#fff' : c.text;
          return (
            <Pressable key={`${idx}-${i}`} accessibilityRole="button" disabled={show} onPress={() => choose(opt)}
              style={({ pressed }) => [{ minHeight: 60, borderRadius: Radius.md, paddingHorizontal: Spacing.lg, backgroundColor: bg, borderWidth: 1, borderColor: show && (isAns || opt === picked) ? bg : c.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm }, pressed && { opacity: 0.85 }]}>
              {show && isAns ? <Ionicons name="checkmark-circle" size={20} color="#fff" /> : show && opt === picked ? <Ionicons name="close-circle" size={20} color="#fff" /> : null}
              <Ar size={26} color={fg} style={{ textAlign: 'center' }}>{opt}</Ar>
            </Pressable>
          );
        })}
      </View>

      {picked !== null ? (
        <Card style={{ gap: Spacing.sm, borderWidth: 1.5, borderColor: isRight ? c.good : c.bad }}>
          <Text style={{ fontFamily: Fonts.uiBold, fontSize: 16, color: isRight ? c.good : c.bad }}>
            {isRight ? 'Correct!' : `Answer: ${q.answer}`}
          </Text>
          {q.rule ? <T kind="muted" style={{ fontSize: 13 }}>{q.rule}</T> : null}
          <Button label="Next question →" onPress={next} />
        </Card>
      ) : null}
    </ScrollView>
  );
}
