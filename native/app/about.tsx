
import { Image, Linking, Pressable, Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../lib/auth';
import { FONT, useTheme } from '../lib/theme';
import { Screen, TopBar } from '../components/ui';

export default function AboutScreen() {
  const { ready, session, profile } = useAuth();
  const { c } = useTheme();
  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;
  return (
    <Screen>
      <TopBar title="About" backTo="/profile" />
      <View style={{ borderRadius: 24, backgroundColor: '#004AAD', padding: 20, overflow: 'hidden', height: 210, justifyContent: 'flex-end' }}>
        <Image source={require('../assets/images/vp-portrait.png')} style={{ position: 'absolute', right: 4, bottom: 0, height: 200, width: 140 }} resizeMode="contain" />
        <Text style={{ fontFamily: FONT.heavy, fontSize: 24, lineHeight: 24, color: '#FFFFFF', width: '60%' }}>KSBSA PRESIDENT HOPEFUL &apos;27</Text>
        <Text style={{ fontFamily: FONT.body, fontSize: 13, color: 'rgba(255,255,255,0.82)', marginTop: 6, width: '60%' }}>Mr. Collins Amoah · Office of the 6th KSBSA Vice President</Text>
      </View>
      <Text style={{ fontFamily: FONT.body, fontSize: 14.5, lineHeight: 22, color: c.ink2, marginTop: 16 }}>
        The KSBSA Resource Portal brings course materials, past questions and timed quizzes for KNUST School of Business students into one app.
      </Text>
      <Text style={{ fontFamily: FONT.bold, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: c.muted, marginTop: 20 }}>Support</Text>
      <Pressable onPress={() => { Linking.openURL('mailto:ksbsa.vp@gmail.com').catch(() => {}); }} style={{ marginTop: 6 }}>
        <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: c.blueInk }}>ksbsa.vp@gmail.com</Text>
      </Pressable>
      <Text style={{ fontFamily: FONT.body, fontSize: 12.5, color: c.muted, marginTop: 24 }}>Version 1.0.0</Text>
    </Screen>
  );
}
