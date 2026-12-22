
import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../lib/auth';
import { LEVELS } from '../lib/constants';
import { initialsFor, type StudentLevel } from '../lib/profile';
import { FONT, useTheme } from '../lib/theme';
import { Btn, Field, Seg } from '../components/ui';

const REFERENCE_PATTERN = /^[A-Za-z0-9-]{5,15}$/;

export default function OnboardingScreen() {
  const { ready, session, profile, completeSignup, signOut } = useAuth();
  const { c } = useTheme();
  const router = useRouter();
  const [fullName, setFullName] = useState(session?.name ?? '');
  const [level, setLevel] = useState<StudentLevel>('level-100');
  const [indexNumber, setIndexNumber] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (profile) return <Redirect href="/" />;

  const trimmedName = fullName.trim();
  const nameError = trimmedName.length < 2 ? 'Enter your name.' : '';
  const trimmedRef = indexNumber.trim().toUpperCase();
  const refError = trimmedRef && !REFERENCE_PATTERN.test(trimmedRef) ? 'Use 5–15 letters or digits, or leave blank.' : '';

  const submit = async () => {
    setSubmitted(true);
    if (nameError || refError) return;
    await completeSignup({ fullName: trimmedName, level, indexNumber: trimmedRef });
    router.replace('/');
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#004AAD' }}>
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingBottom: 40 }}>
        <View style={{ backgroundColor: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5 }}>
          <Text style={{ fontFamily: FONT.medium, fontSize: 12, color: 'rgba(255,255,255,0.94)' }}>Welcome</Text>
        </View>
        <Text style={{ fontFamily: FONT.heavy, fontSize: 34, letterSpacing: -0.6, color: '#FFFFFF', marginTop: 12, textAlign: 'center' }}>ONE LAST STEP</Text>
      </SafeAreaView>

      <View style={{ backgroundColor: c.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: -24, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 30 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.field, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {session.picture ? (
              <Image source={{ uri: session.picture }} style={{ width: 28, height: 28 }} />
            ) : (
              <Text style={{ fontFamily: FONT.heavy, fontSize: 11, color: c.ink }}>{initialsFor(fullName || session.name)}</Text>
            )}
          </View>
          <Text style={{ fontFamily: FONT.body, fontSize: 13, color: c.muted, flexShrink: 1 }} numberOfLines={1}>{session.email}</Text>
        </View>

        <Field label="Full name" value={fullName} onChangeText={setFullName} placeholder="Your name" autoCapitalize="words" error={submitted ? nameError : undefined} />

        <View style={{ marginTop: 14 }}>
          <Text style={{ fontFamily: FONT.medium, fontSize: 13, color: c.ink, marginBottom: 6 }}>Level</Text>
          <Seg options={LEVELS.map((l) => ({ id: l.id, label: l.label }))} value={level} onChange={setLevel} />
        </View>

        <Field label="Reference number (optional)" value={indexNumber} onChangeText={setIndexNumber} placeholder="2094812" autoCapitalize="characters" error={submitted ? refError : undefined} />

        <View style={{ marginTop: 20 }}>
          <Btn label="Create account" onPress={() => { void submit(); }} />
        </View>
        <Btn label="Use another Google account" variant="text" onPress={() => { void signOut(); }} />
      </View>
    </View>
  );
}
