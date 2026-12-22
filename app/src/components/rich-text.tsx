// Inline rich text renderer (handles Arabic Amiri spans inside English grammar text)
// and a reusable interactive QuizBlock used across Lessons, Final Test, Listen, and Level Test.
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Platform, Pressable, Text, View, type StyleProp, type TextStyle } from 'react-native';

import { Button, Card, T } from '@/components/ui';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { InlineContent, QuizQuestion } from '@/lib/types';

export function RichText({ content, style, arabicSize = 20 }: {
  content: InlineContent;
  style?: StyleProp<TextStyle>;
  arabicSize?: number;
}) {
  const c = useTheme();
  if (typeof content === 'string') {
    return <Text style={[{ fontFamily: Fonts.ui, fontSize: 15, lineHeight: 23, color: c.text }, style]}>{content}</Text>;
  }
  return (
    <Text style={[{ fontFamily: Fonts.ui, fontSize: 15, lineHeight: 24, color: c.text }, style]}>
      {content.map((seg, i) => {
        if (seg.t === 'ar') {
          return (
            <Text key={i} style={{ fontFamily: Fonts.arabic, fontSize: arabicSize, lineHeight: arabicSize * 1.5, color: c.brand }}>
              {seg.v}
            </Text>
          );
        }
        if (seg.t === 'tr') return <Text key={i} style={{ fontStyle: 'italic', color: c.textSecondary }}>{seg.v}</Text>;
        if (seg.t === 'hl') return <Text key={i} style={{ fontFamily: Fonts.uiBold, color: c.accent }}>{seg.v}</Text>;
        if (seg.t === 'b') return <Text key={i} style={{ fontFamily: Fonts.uiBold }}>{seg.v}</Text>;
        if (seg.t === 'em') return <Text key={i} style={{ fontStyle: 'italic' }}>{seg.v}</Text>;
        return <Text key={i}>{seg.v}</Text>;
      })}
    </Text>
  );
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function QuizBlock({
  questions,
  onComplete,
  title,
  playClip,
}: {
  questions: QuizQuestion[];
  onComplete?: (score: number, total: number) => void;
  title?: string;
  playClip?: (q: QuizQuestion) => void;
}) {
  const c = useTheme();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const answeredCount = Object.keys(answers).length;
  const score = questions.reduce((acc, q, idx) => acc + (answers[idx] === q.answer ? 1 : 0), 0);
  const done = answeredCount === questions.length && questions.length > 0;

  const pick = (qi: number, oi: number) => {
    if (answers[qi] !== undefined) return;
    const next = { ...answers, [qi]: oi };
    setAnswers(next);
    const right = oi === questions[qi].answer;
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(right ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
    }
    if (Object.keys(next).length === questions.length && onComplete) {
      const totalRight = questions.reduce((acc, q, idx) => acc + (next[idx] === q.answer ? 1 : 0), 0);
      onComplete(totalRight, questions.length);
    }
  };

  return (
    <View style={{ gap: Spacing.md }}>
      {title ? <T kind="label">{title}</T> : null}
      {questions.map((q, qi) => {
        const chosen = answers[qi];
        const show = chosen !== undefined;
        const isRight = show && chosen === q.answer;
        return (
          <Card key={qi} style={{ gap: Spacing.sm, padding: Spacing.md, borderWidth: 1, borderColor: show ? (isRight ? c.good : c.bad) : c.line }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: Spacing.sm }}>
              <View style={{ flex: 1 }}>
                <T kind="label" style={{ marginBottom: 4 }}>Question {qi + 1} of {questions.length}</T>
                <RichText content={q.q} style={{ fontFamily: Fonts.uiBold, fontSize: 15 }} arabicSize={22} />
              </View>
              {q.clip && playClip ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Hear question" onPress={() => playClip(q)}
                  style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="volume-high" size={20} color={c.brand} />
                </Pressable>
              ) : null}
            </View>
            <View style={{ gap: 8, marginTop: 4 }}>
              {q.options.map((opt, oi) => {
                const correct = oi === q.answer;
                const picked = oi === chosen;
                const bg = show && correct ? c.good : show && picked ? c.bad : c.cardAlt;
                const fg = show && (correct || picked) ? '#fff' : c.text;
                const badgeBg = show && (correct || picked) ? 'rgba(255,255,255,0.22)' : c.card;
                return (
                  <Pressable key={oi} accessibilityRole="button" disabled={show} onPress={() => pick(qi, oi)}
                    style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, minHeight: 46, paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: Radius.sm, backgroundColor: bg }, pressed && { opacity: 0.85 }]}>
                    <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: badgeBg, alignItems: 'center', justifyContent: 'center' }}>
                      {show && correct ? <Ionicons name="checkmark" size={16} color="#fff" />
                        : show && picked ? <Ionicons name="close" size={16} color="#fff" />
                          : <Text style={{ fontFamily: Fonts.uiBold, fontSize: 12, color: c.brand }}>{LETTERS[oi] ?? ''}</Text>}
                    </View>
                    <View style={{ flex: 1 }}>
                      <RichText content={opt} style={{ color: fg, fontSize: 15 }} arabicSize={20} />
                    </View>
                  </Pressable>
                );
              })}
            </View>
            {show && q.explain ? (
              <View style={{ backgroundColor: c.cardAlt, borderRadius: Radius.sm, padding: Spacing.sm, marginTop: 2 }}>
                <RichText content={q.explain} style={{ fontSize: 13, lineHeight: 20, color: c.textSecondary }} arabicSize={18} />
              </View>
            ) : null}
          </Card>
        );
      })}
      {done ? (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: c.brandSoft, borderColor: c.brand, borderWidth: 1 }}>
          <Ionicons name="checkmark-circle" size={28} color={c.good} />
          <View style={{ flex: 1 }}>
            <T kind="h2">Score: {score} / {questions.length}</T>
            <T kind="muted">{score === questions.length ? 'Mā shāʾ Allāh — every answer right!' : 'Well done. Review the explanations above.'}</T>
          </View>
          <Button kind="ghost" label="Reset" onPress={() => setAnswers({})} style={{ minHeight: 40, paddingHorizontal: Spacing.md }} />
        </Card>
      ) : null}
    </View>
  );
}
