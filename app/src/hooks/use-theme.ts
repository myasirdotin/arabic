import { useColorScheme } from 'react-native';

import { Colors, type Palette } from '@/constants/theme';
import { useStore } from '@/lib/store';

/** The colours for the theme the learner chose (or the phone's, by default). */
export function useTheme(): Palette & { dark: boolean } {
  const phone = useColorScheme();
  const choice = useStore((s) => s.settings.theme);
  const dark = choice === 'system' ? phone === 'dark' : choice === 'dark';
  return { ...(dark ? Colors.dark : Colors.light), dark };
}
