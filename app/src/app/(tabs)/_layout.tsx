// The four tabs at the bottom: Home, Stories, My words and Settings.
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dueWords, useStore } from '@/lib/store';

export default function TabsLayout() {
  const c = useTheme();
  const due = useStore((s) => dueWords(s.words).length);
  return (
    <Tabs screenOptions={{
      tabBarActiveTintColor: c.brand, tabBarInactiveTintColor: c.textSecondary,
      tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line, height: 64, paddingTop: 6 },
      tabBarLabelStyle: { fontFamily: Fonts.uiBold, fontSize: 11, marginBottom: 6 },
      headerStyle: { backgroundColor: c.background }, headerShadowVisible: false,
      headerTitleStyle: { fontFamily: Fonts.uiBold, color: c.text },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home', headerShown: false, tabBarIcon: ({ color, size }) => <Ionicons name="home" color={color as string} size={size} /> }} />
      <Tabs.Screen name="stories" options={{ title: 'Stories', tabBarIcon: ({ color, size }) => <Ionicons name="book" color={color as string} size={size} /> }} />
      <Tabs.Screen name="words" options={{ title: 'My words', tabBarIcon: ({ color, size }) => <Ionicons name="star" color={color as string} size={size} />, tabBarBadge: due || undefined, tabBarBadgeStyle: { backgroundColor: c.accent } }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: ({ color, size }) => <Ionicons name="settings-sharp" color={color as string} size={size} /> }} />
    </Tabs>
  );
}
