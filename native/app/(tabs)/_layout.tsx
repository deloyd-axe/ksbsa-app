
import { Redirect, Tabs } from 'expo-router';
import { House, LibraryBig, ListChecks, UserRound } from 'lucide-react-native';
import { useAuth } from '../../lib/auth';
import { FONT, useTheme } from '../../lib/theme';

export default function TabsLayout() {
  const { ready, session, profile } = useAuth();
  const { c } = useTheme();
  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.ink,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.line },
        tabBarLabelStyle: { fontFamily: FONT.medium, fontSize: 11 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color }) => <House size={22} strokeWidth={2.2} color={color} /> }} />
      <Tabs.Screen name="library" options={{ title: 'Library', tabBarIcon: ({ color }) => <LibraryBig size={22} strokeWidth={2.2} color={color} /> }} />
      <Tabs.Screen name="quizzes" options={{ title: 'Quizzes', tabBarIcon: ({ color }) => <ListChecks size={22} strokeWidth={2.2} color={color} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color }) => <UserRound size={22} strokeWidth={2.2} color={color} /> }} />
    </Tabs>
  );
}
