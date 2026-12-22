
import { Image, Pressable, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { ChevronRight, FileText, ListChecks, Search } from 'lucide-react-native';
import { useAuth } from '../../lib/auth';
import { initialsFor } from '../../lib/profile';
import { FONT, useTheme } from '../../lib/theme';
import { Card, ICON, Row, STROKE, Screen, Title } from '../../components/ui';

export default function HomeTab() {
  const { ready, session, profile } = useAuth();
  const { c, isDark } = useTheme();
  const router = useRouter();
  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: 10 }}>
        <Image source={isDark ? require('../../assets/images/ksb-logo-horizontal-white.png') : require('../../assets/images/ksb-logo-horizontal.png')} style={{ height: 24, width: 132 }} resizeMode="contain" />
        <View style={{ flex: 1 }} />
        <Pressable onPress={() => router.push('/search')} accessibilityLabel="Search" style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.field, alignItems: 'center', justifyContent: 'center' }}>
          <Search size={ICON} strokeWidth={STROKE} color={c.ink} />
        </Pressable>
        <Pressable onPress={() => router.push('/profile')} accessibilityLabel="Profile" style={{ marginLeft: 8, width: 42, height: 42, borderRadius: 21, backgroundColor: c.field, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: FONT.heavy, fontSize: 14, color: c.ink }}>{initialsFor(profile.fullName)}</Text>
        </Pressable>
      </View>

      <Title>Course materials</Title>

      <Card style={{ marginTop: 12 }}>
        <Row onPress={() => router.push('/past-questions')}>
          <FileText size={ICON} strokeWidth={STROKE} color={c.ink} />
          <Text style={{ flex: 1, fontFamily: FONT.bold, fontSize: 16, color: c.ink }}>Past questions</Text>
          <ChevronRight size={ICON} strokeWidth={STROKE} color={c.muted} />
        </Row>
        <View style={{ height: 1, backgroundColor: c.line, marginLeft: 16 }} />
        <Row onPress={() => router.push('/quizzes')}>
          <ListChecks size={ICON} strokeWidth={STROKE} color={c.ink} />
          <Text style={{ flex: 1, fontFamily: FONT.bold, fontSize: 16, color: c.ink }}>Timed quizzes</Text>
          <ChevronRight size={ICON} strokeWidth={STROKE} color={c.muted} />
        </Row>
      </Card>

      <Pressable onPress={() => router.push('/about')} style={({ pressed }) => ({ marginTop: 16, borderRadius: 24, backgroundColor: '#004AAD', overflow: 'hidden', height: 168, padding: 18, opacity: pressed ? 0.9 : 1 })}>
        <Image source={require('../../assets/images/vp-portrait.png')} style={{ position: 'absolute', right: 8, bottom: 0, height: 150, width: 110 }} resizeMode="contain" />
        <Text style={{ fontFamily: FONT.heavy, fontSize: 11, letterSpacing: 1.2, color: 'rgba(255,255,255,0.85)' }}>ABOUT</Text>
        <Text style={{ fontFamily: FONT.heavy, fontSize: 22, lineHeight: 22, color: '#FFFFFF', marginTop: 8, width: '62%' }}>KSBSA PRESIDENT HOPEFUL &apos;27</Text>
        <Text style={{ fontFamily: FONT.body, fontSize: 13, color: 'rgba(255,255,255,0.82)', marginTop: 8, width: '62%' }}>The Office of the 6th KSBSA Vice President</Text>
      </Pressable>
    </Screen>
  );
}
