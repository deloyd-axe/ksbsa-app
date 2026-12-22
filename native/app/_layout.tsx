
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { AuthProvider, useAuth } from '../lib/auth';
import { ThemeProvider, useTheme } from '../lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Inner() {
  const { ready } = useAuth();
  const { c, isDark } = useTheme();
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  if (!ready) return null;
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.paper }, animation: 'slide_from_right' }} />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'Onest-500': require('../assets/fonts/Onest-500.ttf'),
    'Onest-600': require('../assets/fonts/Onest-600.ttf'),
    'Onest-700': require('../assets/fonts/Onest-700.ttf'),
    'Nunito-800': require('../assets/fonts/NunitoSans-800.ttf'),
    'Nunito-900': require('../assets/fonts/NunitoSans-900.ttf'),
  });
  if (!fontsLoaded) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <Inner />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
