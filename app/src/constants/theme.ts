// Colours, fonts and spacing for the whole app (light and dark), in the website's calm green and paper colours.
import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1d2733',
    textSecondary: '#5b6672',
    background: '#f8f4ec',
    card: '#ffffff',
    cardAlt: '#f1ebdf',
    line: '#e4dccb',
    brand: '#0f5c45',
    brandSoft: '#e3f1ea',
    onBrand: '#ffffff',
    accent: '#c58a1a',
    good: '#1f8a4c',
    bad: '#c0392b',
    highlight: '#fff1c2',
  },
  dark: {
    text: '#eef2ef',
    textSecondary: '#a6b3ad',
    background: '#0f1614',
    card: '#18221f',
    cardAlt: '#1f2b27',
    line: '#2b3a35',
    brand: '#5cc79d',
    brandSoft: '#1d3a30',
    onBrand: '#0b1512',
    accent: '#e2b04b',
    good: '#4cc27f',
    bad: '#ef6b5b',
    highlight: '#3a3417',
  },
} as const;

export type Palette = { [K in keyof typeof Colors.light]: string };

/** Font names, loaded in src/app/_layout.tsx. */
export const Fonts = {
  arabic: 'Amiri_400Regular',
  arabicBold: 'Amiri_700Bold',
  urdu: 'NotoNastaliqUrdu',
  ui: 'Inter_500Medium',
  uiBold: 'Inter_700Bold',
} as const;

export const Spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const Radius = { sm: 10, md: 14, lg: 20, pill: 999 } as const;
export const MaxContentWidth = 720;

export const shadow = Platform.select({
  web: { boxShadow: '0 4px 18px rgba(0,0,0,0.08)' } as object,
  default: { elevation: 2, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
});
