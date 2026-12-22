
import { useState } from 'react';
import { Image, Linking, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../lib/auth';
import { FONT, useTheme } from '../lib/theme';

type Mode = 'signup' | 'signin';

export default function SignInScreen() {
  const { ready, session, profile, signInWithGoogle } = useAuth();
  const { c } = useTheme();
  const [mode, setMode] = useState<Mode>('signup');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!ready) return null;
  if (session && profile) return <Redirect href="/" />;
  if (session) return <Redirect href="/onboarding" />;

  const isSignup = mode === 'signup';
  const go = async () => {
    if (busy) return;
    setError('');
    setBusy(true);
    const out = await signInWithGoogle();
    setBusy(false);
    if (out.status === 'error') setError('Could not finish Google sign-in. Try again.');
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#004AAD' }}>
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={{ flex: 1, overflow: 'hidden' }}>
          <Image source={require('../assets/images/ksb-logo-horizontal-white.png')} style={{ position: 'absolute', left: 24, top: 14, height: 22, width: 122 }} resizeMode="contain" />
          <Text style={{ position: 'absolute', left: 24, right: 120, top: 104, fontFamily: FONT.heavy, fontSize: 31, lineHeight: 31, letterSpacing: -0.6, color: '#FFFFFF' }}>
            ALL YOUR COURSE MATERIAL IN ONE PLACE!
          </Text>
          <Image source={require('../assets/images/auth-student.webp')} style={{ position: 'absolute', right: -70, bottom: 0, width: 290, height: 400 }} resizeMode="contain" />
        </View>
      </SafeAreaView>

      <View style={{ backgroundColor: c.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: -24, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 30 }}>
        <View style={{ alignSelf: 'flex-start', backgroundColor: c.field, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5 }}>
          <Text style={{ fontFamily: FONT.medium, fontSize: 12, color: c.ink2 }}>Welcome</Text>
        </View>
        <Text style={{ fontFamily: FONT.display, fontSize: 26, letterSpacing: -0.5, color: c.ink, marginTop: 12 }}>
          {isSignup ? 'Sign up to KSBSA' : 'Sign in to KSBSA'}
        </Text>

        <Pressable onPress={go} disabled={busy} style={({ pressed }) => ({ height: 50, borderRadius: 999, backgroundColor: c.blue, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, marginTop: 16, opacity: busy ? 0.6 : pressed ? 0.85 : 1 })}>
          <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: FONT.heavy, fontSize: 13, color: c.blue }}>G</Text>
          </View>
          <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: '#FFFFFF' }}>
            {busy ? (isSignup ? 'Signing up…' : 'Signing in…') : isSignup ? 'Sign up with Google' : 'Sign in with Google'}
          </Text>
        </Pressable>
        {error ? <Text style={{ fontFamily: FONT.medium, fontSize: 13, color: c.danger, marginTop: 10 }}>{error}</Text> : null}

        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 14 }}>
          <Text style={{ fontFamily: FONT.body, fontSize: 14, color: c.muted }}>{isSignup ? 'Already have an account? ' : 'New to KSBSA? '}</Text>
          <Pressable onPress={() => { setMode(isSignup ? 'signin' : 'signup'); setError(''); }}>
            <Text style={{ fontFamily: FONT.bold, fontSize: 14, color: c.blueInk }}>{isSignup ? 'Sign in' : 'Sign up'}</Text>
          </Pressable>
        </View>

        <View style={{ borderTopWidth: 1, borderTopColor: c.line, marginTop: 12, paddingTop: 8, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontFamily: FONT.body, fontSize: 14, color: c.muted }}>Need help? </Text>
          <Pressable onPress={() => { Linking.openURL('mailto:ksbsa.vp@gmail.com').catch(() => {}); }}>
            <Text style={{ fontFamily: FONT.bold, fontSize: 14, color: c.blueInk }}>Contact</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
