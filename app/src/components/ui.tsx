// Small building blocks used by every screen, so buttons, cards and text look the same everywhere.
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { Fonts, Radius, Spacing, shadow } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/lib/store';

export function T({ children, style, kind = 'body', numberOfLines }: {
  children: ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number;
  kind?: 'title' | 'h2' | 'body' | 'small' | 'muted' | 'label';
}) {
  const c = useTheme();
  const base: TextStyle =
    kind === 'title' ? { fontSize: 28, lineHeight: 34, fontFamily: Fonts.uiBold, color: c.text }
    : kind === 'h2' ? { fontSize: 19, lineHeight: 25, fontFamily: Fonts.uiBold, color: c.text }
    : kind === 'small' ? { fontSize: 13, lineHeight: 18, fontFamily: Fonts.ui, color: c.text }
    : kind === 'muted' ? { fontSize: 14, lineHeight: 20, fontFamily: Fonts.ui, color: c.textSecondary }
    : kind === 'label' ? { fontSize: 12, lineHeight: 16, fontFamily: Fonts.uiBold, color: c.textSecondary, letterSpacing: 0.6, textTransform: 'uppercase' }
    : { fontSize: 16, lineHeight: 23, fontFamily: Fonts.ui, color: c.text };
  return <Text style={[base, style]} numberOfLines={numberOfLines}>{children}</Text>;
}

/** Arabic with full harakat: a font made for it, right to left, with room above and below for the marks. */
export function Ar({ children, size = 24, style, color }: { children: ReactNode; size?: number; style?: StyleProp<TextStyle>; color?: string }) {
  const c = useTheme();
  const scale = useStore((s) => s.settings.arabicSize);
  const fs = size * scale;
  return (
    <Text style={[{ fontFamily: Fonts.arabic, fontSize: fs, lineHeight: fs * 1.85, color: color ?? c.text, writingDirection: 'rtl', textAlign: 'right' }, style]}>
      {children}
    </Text>
  );
}

export function Ur({ children, size = 17, style }: { children: ReactNode; size?: number; style?: StyleProp<TextStyle> }) {
  const c = useTheme();
  return (
    <Text style={[{ fontFamily: Fonts.urdu, fontSize: size, lineHeight: size * 2.1, color: c.textSecondary, writingDirection: 'rtl', textAlign: 'right' }, style]}>
      {children}
    </Text>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const c = useTheme();
  const box: ViewStyle = { backgroundColor: c.card, borderRadius: Radius.lg, padding: Spacing.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, ...shadow };
  if (!onPress) return <View style={[box, style]}>{children}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [box, style, pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] }]}>
      {children}
    </Pressable>
  );
}

export function Button({ label, onPress, kind = 'primary', icon, style, disabled, accessibilityLabel, textColor }: {
  label?: string; onPress: () => void; kind?: 'primary' | 'soft' | 'ghost'; icon?: ReactNode;
  style?: StyleProp<ViewStyle>; disabled?: boolean; accessibilityLabel?: string; textColor?: string;
}) {
  const c = useTheme();
  const bg = kind === 'primary' ? c.brand : kind === 'soft' ? c.brandSoft : 'transparent';
  const fg = textColor ?? (kind === 'primary' ? c.onBrand : c.brand);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        { minHeight: 48, paddingHorizontal: Spacing.lg, borderRadius: Radius.pill, backgroundColor: bg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
        kind === 'ghost' && { borderWidth: 1, borderColor: c.line },
        pressed && { opacity: 0.8 }, disabled && { opacity: 0.4 }, style,
      ]}>
      {icon}
      {label ? <Text style={{ color: fg, fontFamily: Fonts.uiBold, fontSize: 15 }}>{label}</Text> : null}
    </Pressable>
  );
}

/** A row of choices where one is picked, e.g. Once · 2× · 3×. */
export function Segments<V extends string | number>({ value, options, onChange }: {
  value: V; options: { value: V; label: string }[]; onChange: (v: V) => void;
}) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={{ flexGrow: 1, minHeight: 44, paddingHorizontal: 12, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center',
              backgroundColor: on ? c.brand : c.cardAlt, borderWidth: 1, borderColor: on ? c.brand : c.line }}>
            <Text style={{ color: on ? c.onBrand : c.text, fontFamily: on ? Fonts.uiBold : Fonts.ui, fontSize: 14 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Toggle({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md, minHeight: 48, paddingVertical: 6 }}>
      <View style={{ flex: 1 }}>
        <T>{label}</T>
        {hint ? <T kind="muted">{hint}</T> : null}
      </View>
      <View style={{ width: 50, height: 30, borderRadius: 15, padding: 3, backgroundColor: value ? c.brand : c.line, alignItems: value ? 'flex-end' : 'flex-start' }}>
        <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' }} />
      </View>
    </Pressable>
  );
}

export function Chip({ label, tone = 'soft' }: { label: string; tone?: 'soft' | 'good' | 'accent' }) {
  const c = useTheme();
  const bg = tone === 'good' ? c.good : tone === 'accent' ? c.accent : c.brandSoft;
  const fg = tone === 'soft' ? c.brand : '#fff';
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: bg, borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 3 }}>
      <Text style={{ color: fg, fontFamily: Fonts.uiBold, fontSize: 12 }}>{label}</Text>
    </View>
  );
}
