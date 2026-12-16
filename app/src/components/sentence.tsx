// One Arabic sentence whose words can be tapped. The word being read lights up; with "meaning under every
// word" on, each word shows its meaning below it.
import { Pressable, Text, View } from 'react-native';

import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/lib/store';
import type { Word } from '@/lib/types';

export function Sentence({ words, size, activeWord = -1, onWord, center, color }: {
  words: Word[]; size: number; activeWord?: number; onWord: (i: number) => void; center?: boolean; color?: string;
}) {
  const c = useTheme();
  const scale = useStore((s) => s.settings.arabicSize);
  const showWords = useStore((s) => s.settings.showWords);
  const karaoke = useStore((s) => s.settings.karaoke);
  const fs = size * scale;
  const lit = karaoke ? activeWord : -1;

  if (showWords) {
    return (
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: center ? 'center' : 'flex-start', columnGap: 10, rowGap: 6 }}>
        {words.map((w, i) => (
          <Pressable key={i} onPress={() => onWord(i)} accessibilityRole="button" accessibilityLabel={`${w.key}: ${w.en ?? ''}`}
            style={{ alignItems: 'center', borderRadius: Radius.sm, paddingHorizontal: 6, paddingBottom: 4, maxWidth: 140, backgroundColor: i === lit ? c.highlight : c.cardAlt }}>
            <Text style={{ fontFamily: Fonts.arabic, fontSize: fs, lineHeight: fs * 1.8, color: color ?? c.text }}>{w.w}</Text>
            <Text style={{ fontFamily: Fonts.ui, fontSize: 11, lineHeight: 14, color: c.textSecondary, textAlign: 'center' }}>{w.en ?? ''}</Text>
          </Pressable>
        ))}
      </View>
    );
  }

  return (
    <Text style={{ fontFamily: Fonts.arabic, fontSize: fs, lineHeight: fs * 1.9, color: color ?? c.text, writingDirection: 'rtl', textAlign: center ? 'center' : 'right' }}>
      {words.map((w, i) => (
        <Text key={i}>
          <Text onPress={() => onWord(i)} accessibilityRole="button" accessibilityLabel={`${w.key}: ${w.en ?? ''}`}
            style={i === lit ? { backgroundColor: c.highlight, color: c.brand } : undefined}>{w.w}</Text>
          {i < words.length - 1 ? ' ' : ''}
        </Text>
      ))}
    </Text>
  );
}
