// The app's frame: fonts, saved settings, colours (light or dark) and the screens.
import { Amiri_400Regular } from '@expo-google-fonts/amiri/400Regular';
import { Amiri_700Bold } from '@expo-google-fonts/amiri/700Bold';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { loadStore } from '@/lib/store';

void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsReady, fontError] = useFonts({
    Amiri_400Regular, Amiri_700Bold, Inter_500Medium, Inter_700Bold,
    NotoNastaliqUrdu: require('../../assets/fonts/NotoNastaliqUrdu-Regular.ttf'),
  });
  const [storeReady, setStoreReady] = useState(false);
  const c = useTheme();

  useEffect(() => { void loadStore().finally(() => setStoreReady(true)); }, []);
  const ready = (fontsReady || !!fontError) && storeReady;
  useEffect(() => { if (ready) void SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  if (!ready) return null;

  const base = c.dark ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, background: c.background, card: c.card, text: c.text, border: c.line, primary: c.brand } };
  return (
    <ThemeProvider value={theme}>
      <StatusBar style={c.dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerTitleStyle: { fontFamily: Fonts.uiBold }, headerShadowVisible: false, contentStyle: { backgroundColor: c.background } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="story/[id]" options={{ title: '' }} />
        <Stack.Screen name="lesson/[n]" options={{ title: 'Lesson' }} />
        <Stack.Screen name="words" options={{ title: 'My words' }} />
        <Stack.Screen name="listen" options={{ title: 'Listening practice' }} />
        <Stack.Screen name="speak" options={{ title: 'Speaking practice' }} />
        <Stack.Screen name="level-test" options={{ title: 'Level test' }} />
        <Stack.Screen name="verb-quiz" options={{ title: 'Verb & noun quiz' }} />
        <Stack.Screen name="phrasebook" options={{ title: 'Umrah & Hajj Phrasebook' }} />
        <Stack.Screen name="quiz/[id]" options={{ title: 'Questions', presentation: 'modal' }} />
        <Stack.Screen name="review" options={{ title: 'Review my words', presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  );
}
