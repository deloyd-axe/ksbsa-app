
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useAuth } from '../../../lib/auth';
import { COURSES, getQuizLevel, getQuizSemester, quizDisplay } from '../../../lib/quiz';
import { FONT, useTheme } from '../../../lib/theme';
import { Card, Hint, ICON, Row, STROKE, Screen, TopBar } from '../../../components/ui';

export default function QuizListScreen() {
  const { ready, session, profile } = useAuth();
  const { c } = useTheme();
  const router = useRouter();
  const { level, semester } = useLocalSearchParams<{ level: string; semester: string }>();
  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;
  const quizLevel = getQuizLevel(String(level));
  const quizSem = getQuizSemester(String(semester));
  if (!quizLevel || !quizSem) return <Redirect href="/quizzes" />;
  const list = COURSES.filter((course) => course.year === quizLevel.year && course.semester === quizSem.id);

  return (
    <Screen>
      <TopBar title={`${quizLevel.label} · ${quizSem.label}`} backTo={`/quizzes/${quizLevel.id}`} />
      {list.length === 0 ? <Hint>No quizzes here yet.</Hint> : (
        <Card style={{ marginTop: 8 }}>
          {list.map((course, i) => {
            const display = quizDisplay(course);
            return (
              <View key={course.slug}>
                {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 16 }} /> : null}
                <Row onPress={() => router.push(`/quiz/${course.slug}`)}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: c.ink }}>{display.title}</Text>
                    <Text style={{ fontFamily: FONT.body, fontSize: 13, color: c.muted, marginTop: 2 }}>{display.code} · {course.questions.length} questions · {course.durationMinutes} min</Text>
                  </View>
                  <ChevronRight size={ICON} strokeWidth={STROKE} color={c.muted} />
                </Row>
              </View>
            );
          })}
        </Card>
      )}
    </Screen>
  );
}
