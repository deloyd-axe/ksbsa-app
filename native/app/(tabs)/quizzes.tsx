
import { Pressable, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { useAuth } from '../../lib/auth';
import { COURSES, QUIZ_LEVELS } from '../../lib/quiz';
import { FONT, useTheme } from '../../lib/theme';
import { Card, ICON, Row, STROKE, Screen, Title } from '../../components/ui';

export default function QuizzesTab() {
  const { ready, session, profile } = useAuth();
  const { c } = useTheme();
  const router = useRouter();
  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Title>Quizzes</Title>
        <Pressable onPress={() => router.push('/results')}>
          <Text style={{ fontFamily: FONT.bold, fontSize: 14, color: c.blueInk }}>Results</Text>
        </Pressable>
      </View>

      <Card style={{ marginTop: 10 }}>
        {QUIZ_LEVELS.map((lvl, i) => {
          const count = COURSES.filter((course) => course.year === lvl.year).length;
          return (
            <View key={lvl.id}>
              {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 16 }} /> : null}
              <Row onPress={() => router.push(`/quizzes/${lvl.id}`)}>
                <Text style={{ flex: 1, fontFamily: FONT.display, fontSize: 19, letterSpacing: -0.4, color: c.ink }}>{lvl.label}</Text>
                <Text style={{ fontFamily: FONT.body, fontSize: 13, color: c.muted, marginRight: 4 }}>{count > 0 ? `${count} ${count === 1 ? 'quiz' : 'quizzes'}` : 'No quizzes yet'}</Text>
                <ChevronRight size={ICON} strokeWidth={STROKE} color={c.muted} />
              </Row>
            </View>
          );
        })}
      </Card>
    </Screen>
  );
}
