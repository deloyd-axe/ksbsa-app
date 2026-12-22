import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { ThemeProvider } from '../lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'Onest-500': require('../assets/fonts/Onest-500.ttf'),
    'Onest-600': require('../assets/fonts/Onest-600.ttf'),
    'Onest-700': require('../assets/fonts/Onest-700.ttf'),
    'Nunito-800': require('../assets/fonts/NunitoSans-800.ttf'),
    'Nunito-900': require('../assets/fonts/NunitoSans-900.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
