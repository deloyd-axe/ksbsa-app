
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useAuth } from '../../lib/auth';
import { COURSES, QUIZ_SEMESTERS, getQuizLevel } from '../../lib/quiz';
import { FONT, useTheme } from '../../lib/theme';
import { Card, ICON, Row, STROKE, Screen, TopBar } from '../../components/ui';

export default function QuizSemestersScreen() {
  const { ready, session, profile } = useAuth();
  const { c } = useTheme();
  const router = useRouter();
  const { level } = useLocalSearchParams<{ level: string }>();
  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;
  const quizLevel = getQuizLevel(String(level));
  if (!quizLevel) return <Redirect href="/quizzes" />;

  return (
    <Screen>
      <TopBar title={quizLevel.label} backTo="/quizzes" />
      <Card style={{ marginTop: 8 }}>
        {QUIZ_SEMESTERS.map((sem, i) => {
          const count = COURSES.filter((course) => course.year === quizLevel.year && course.semester === sem.id).length;
          return (
            <View key={sem.id}>
              {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 16 }} /> : null}
              <Row onPress={() => router.push(`/quizzes/${quizLevel.id}/${sem.id}`)}>
                <Text style={{ flex: 1, fontFamily: FONT.bold, fontSize: 16, color: c.ink }}>{sem.label}</Text>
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
