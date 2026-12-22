
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useAuth } from '../lib/auth';
import { getCourseBySlug, readSubmissions, type SubmissionRecord } from '../lib/quiz';
import { FONT, useTheme } from '../lib/theme';
import { Card, Hint, Screen, TopBar } from '../components/ui';

export default function ResultsScreen() {
  const { ready, session, profile } = useAuth();
  const { c } = useTheme();
  const router = useRouter();
  const [subs, setSubs] = useState<SubmissionRecord[] | null>(null);
  const [openRef, setOpenRef] = useState<string | null>(null);

  useEffect(() => { readSubmissions().then(setSubs).catch(() => setSubs([])); }, []);
  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;

  return (
    <Screen>
      <TopBar title="My results" backTo="/quizzes" />
      {subs === null ? <Hint>Loading…</Hint> : null}
      {subs && subs.length === 0 ? (
        <>
          <Hint>No attempts yet. Take a quiz and your score shows up here.</Hint>
          <BtnWrapper label="Browse quizzes" onPress={() => router.push('/quizzes')} />
        </>
      ) : null}
      {(subs ?? []).map((sub) => {
        const open = openRef === sub.submissionRef;
        const course = getCourseBySlug(sub.courseSlug);
        return (
          <Pressable key={sub.submissionRef} onPress={() => setOpenRef(open ? null : sub.submissionRef)}>
            <Card style={{ padding: 16, marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: c.ink }}>{sub.courseTitle}</Text>
                  <Text style={{ fontFamily: FONT.body, fontSize: 12.5, color: c.muted, marginTop: 2 }}>{new Date(sub.submittedAt).toLocaleDateString()} · {sub.score}/{sub.totalQuestions} correct</Text>
                </View>
                <Text style={{ fontFamily: FONT.heavy, fontSize: 22, color: sub.percentage >= 50 ? c.success : c.danger }}>{sub.percentage}%</Text>
              </View>
              {open && course ? (
                <View style={{ marginTop: 12, gap: 10 }}>
                  {course.questions.map((q, i) => {
                    const given = sub.answers[q.id];
                    const ok = given === q.correctOption;
                    return (
                      <View key={q.id}>
                        <Text style={{ fontFamily: FONT.medium, fontSize: 13.5, lineHeight: 20, color: c.ink }}>{i + 1}. {q.prompt}</Text>
                        <Text style={{ fontFamily: FONT.body, fontSize: 13, color: ok ? c.success : c.danger, marginTop: 2 }}>
                          {ok ? 'Correct' : `Your answer: ${given ?? '—'} · Correct: ${q.correctOption}`}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              ) : null}
            </Card>
          </Pressable>
        );
      })}
    </Screen>
  );
}

function BtnWrapper({ label, onPress }: { label: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} style={{ height: 48, borderRadius: 999, backgroundColor: c.blue, alignItems: 'center', justifyContent: 'center', marginTop: 6 }}>
      <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: '#FFFFFF' }}>{label}</Text>
    </Pressable>
  );
}
