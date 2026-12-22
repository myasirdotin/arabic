// The four tabs at the bottom: Home, Stories, My words and Settings.
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dueWords, useStore } from '@/lib/store';

export default function TabsLayout() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const due = useStore((s) => dueWords(s.words).length);
  const bottomPad = Math.max(insets.bottom, 8);
  return (
    <Tabs screenOptions={{
      tabBarActiveTintColor: c.brand, tabBarInactiveTintColor: c.textSecondary,
      tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line, height: 58 + bottomPad, paddingTop: 6, paddingBottom: bottomPad },
      tabBarLabelStyle: { fontFamily: Fonts.uiBold, fontSize: 11 },
      headerStyle: { backgroundColor: c.background }, headerShadowVisible: false,
      headerTitleStyle: { fontFamily: Fonts.uiBold, color: c.text },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home', headerShown: false, tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'home' : 'home-outline'} color={color as string} size={size} /> }} />
      <Tabs.Screen name="lessons" options={{ title: 'Lessons', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'school' : 'school-outline'} color={color as string} size={size} /> }} />
      <Tabs.Screen name="stories" options={{ title: 'Stories', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'book' : 'book-outline'} color={color as string} size={size} /> }} />
      <Tabs.Screen name="practice" options={{ title: 'Practice', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'fitness' : 'fitness-outline'} color={color as string} size={size} />, tabBarBadge: due || undefined, tabBarBadgeStyle: { backgroundColor: c.accent, color: '#fff', fontFamily: Fonts.uiBold, fontSize: 10 } }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? 'settings' : 'settings-outline'} color={color as string} size={size} /> }} />
    </Tabs>
  );
}
