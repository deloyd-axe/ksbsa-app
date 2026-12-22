
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { useAuth } from '../../lib/auth';
import { LEVELS } from '../../lib/constants';
import { initialsFor, type StudentLevel } from '../../lib/profile';
import { readSubmissions, type SubmissionRecord } from '../../lib/quiz';
import { FONT, useTheme, type ThemeMode } from '../../lib/theme';
import { Btn, Card, Field, ICON, Row, STROKE, Screen, Seg, Title } from '../../components/ui';

const THEME_OPTIONS: { id: ThemeMode; label: string }[] = [
  { id: 'system', label: 'System' }, { id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark A' }, { id: 'dark-b', label: 'Dark B' },
];

export default function ProfileTab() {
  const { ready, session, profile, updateProfile, signOut } = useAuth();
  const { c, mode, setMode } = useTheme();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [level, setLevel] = useState<StudentLevel>(profile?.level ?? 'level-100');
  const [indexNumber, setIndexNumber] = useState(profile?.indexNumber ?? '');
  const [error, setError] = useState('');
  const [subs, setSubs] = useState<SubmissionRecord[]>([]);

  useEffect(() => { readSubmissions().then(setSubs).catch(() => {}); }, [profile]);

  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;

  const levelLabel = LEVELS.find((l) => l.id === profile.level)?.label ?? '';
  const metaLine = [levelLabel, profile.indexNumber].filter(Boolean).join(' · ');
  const attempts = subs.length;
  const average = attempts ? Math.round(subs.reduce((sum, s) => sum + s.percentage, 0) / attempts) : 0;

  const startEdit = () => {
    setFullName(profile.fullName); setLevel(profile.level); setIndexNumber(profile.indexNumber); setError(''); setEditing(true);
  };
  const saveEdit = async () => {
    if (fullName.trim().length < 2) { setError('Enter your name.'); return; }
    await updateProfile({ fullName, level, indexNumber });
    setEditing(false);
  };
  const confirmSignOut = () => {
    Alert.alert('Sign out?', 'Sign in again with Google to get back in. Your profile and quiz results stay on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => { void signOut(); } },
    ]);
  };

  return (
    <Screen>
      <Title>Profile</Title>

      <Card style={{ padding: 18, marginTop: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: c.field, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: FONT.heavy, fontSize: 22, color: c.ink }}>{initialsFor(profile.fullName)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FONT.display, fontSize: 21, letterSpacing: -0.4, color: c.ink }} numberOfLines={1}>{profile.fullName}</Text>
            <Text style={{ fontFamily: FONT.body, fontSize: 13, color: c.ink2, marginTop: 2 }} numberOfLines={1}>{profile.email}</Text>
            {metaLine ? <Text style={{ fontFamily: FONT.body, fontSize: 13, color: c.muted, marginTop: 4 }}>{metaLine}</Text> : null}
          </View>
        </View>
        {editing ? (
          <View>
            <Field label="Full name" value={fullName} onChangeText={setFullName} autoCapitalize="words" error={error} />
            <View style={{ marginTop: 14 }}>
              <Text style={{ fontFamily: FONT.medium, fontSize: 13, color: c.ink, marginBottom: 6 }}>Level</Text>
              <Seg options={LEVELS.map((l) => ({ id: l.id, label: l.label }))} value={level} onChange={setLevel} />
            </View>
            <Field label="Reference number (optional)" value={indexNumber} onChangeText={setIndexNumber} autoCapitalize="characters" placeholder="2094812" />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <View style={{ flex: 1 }}><Btn label="Cancel" variant="secondary" onPress={() => setEditing(false)} /></View>
              <View style={{ flex: 1 }}><Btn label="Save changes" onPress={() => { void saveEdit(); }} /></View>
            </View>
          </View>
        ) : (
          <View style={{ marginTop: 14 }}><Btn label="Edit profile" variant="secondary" onPress={startEdit} /></View>
        )}
      </Card>

      <Card style={{ marginTop: 14 }}>
        <Row onPress={() => router.push('/results')}>
          <Text style={{ flex: 1, fontFamily: FONT.bold, fontSize: 15, color: c.ink }}>My results</Text>
          <ChevronRight size={ICON} strokeWidth={STROKE} color={c.muted} />
        </Row>
        {attempts > 0 ? (
          <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 14, gap: 20 }}>
            <View><Text style={{ fontFamily: FONT.display, fontSize: 20, color: c.ink }}>{attempts}</Text><Text style={{ fontFamily: FONT.body, fontSize: 12, color: c.muted }}>Attempts</Text></View>
            <View><Text style={{ fontFamily: FONT.display, fontSize: 20, color: c.ink }}>{new Set(subs.map((s) => s.courseSlug)).size}</Text><Text style={{ fontFamily: FONT.body, fontSize: 12, color: c.muted }}>Quizzes</Text></View>
            <View><Text style={{ fontFamily: FONT.display, fontSize: 20, color: c.ink }}>{average}%</Text><Text style={{ fontFamily: FONT.body, fontSize: 12, color: c.muted }}>Average</Text></View>
          </View>
        ) : (
          <Text style={{ fontFamily: FONT.body, fontSize: 13, color: c.muted, paddingHorizontal: 16, paddingBottom: 14 }}>No attempts yet.</Text>
        )}
      </Card>

      <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: c.ink, marginTop: 22, marginBottom: 8 }}>Appearance</Text>
      <Seg options={THEME_OPTIONS} value={mode} onChange={setMode} />

      <Card style={{ marginTop: 18 }}>
        <Row onPress={() => router.push('/about')}>
          <Text style={{ flex: 1, fontFamily: FONT.bold, fontSize: 15, color: c.ink }}>About</Text>
          <ChevronRight size={ICON} strokeWidth={STROKE} color={c.muted} />
        </Row>
      </Card>

      <View style={{ marginTop: 16 }}>
        <Btn label="Sign out" variant="secondary" onPress={confirmSignOut} />
      </View>
    </Screen>
  );
}
