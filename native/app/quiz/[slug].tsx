
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../lib/auth';
import {
  EXAM_RULES, addSubmission, clearActiveSession, formatCountdown, getCourseBySlug, grade, loadActiveSession,
  makeRef, quizDisplay, saveActiveSession, type OptionKey,
} from '../../lib/quiz';
import { FONT, useTheme } from '../../lib/theme';
import { Btn, Card, Field, Hint, Screen, TopBar } from '../../components/ui';

const PER_PAGE = 5;

export default function QuizScreen() {
  const { ready, session, profile } = useAuth();
  const { c } = useTheme();
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const course = getCourseBySlug(String(slug));

  const [stage, setStage] = useState<'checkin' | 'exam'>('checkin');
  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [indexNumber, setIndexNumber] = useState(profile?.indexNumber ?? '');
  const [nameError, setNameError] = useState('');
  const [answers, setAnswers] = useState<Record<number, OptionKey>>({});
  const [page, setPage] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [deadlineAt, setDeadlineAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const submittedRef = useRef(false);

  useEffect(() => {
    if (!slug || !ready) return;
    loadActiveSession(String(slug)).then((active) => {
      if (active && active.deadlineAt > Date.now()) {
        setStartedAt(active.startedAt);
        setDeadlineAt(active.deadlineAt);
        setAnswers(active.answers ?? {});
        setStage('exam');
      } else {
        clearActiveSession(String(slug)).catch(() => {});
      }
    }).catch(() => {});
  }, [slug, ready]);

  useEffect(() => {
    if (stage !== 'exam') return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [stage]);

  const questions = course?.questions ?? [];
  const pageCount = Math.max(1, Math.ceil(questions.length / (course?.questionsPerPage ?? PER_PAGE)));
  const perPage = course?.questionsPerPage ?? PER_PAGE;
  const pageQuestions = useMemo(() => questions.slice(page * perPage, page * perPage + perPage), [questions, page, perPage]);
  const remaining = Math.max(0, deadlineAt - now);

  if (!ready) return null;
  if (!session) return <Redirect href="/sign-in" />;
  if (!profile) return <Redirect href="/onboarding" />;
  if (!course) return <Redirect href="/quizzes" />;

  const finish = async () => {
    if (!course || submittedRef.current) return;
    submittedRef.current = true;
    const g = grade(course, answers);
    const display = quizDisplay(course);
    const submittedAt = Date.now();
    await addSubmission({
      submissionRef: makeRef(course.slug),
      courseSlug: course.slug,
      courseTitle: display.title,
      student: { fullName: fullName.trim() || profile.fullName, indexNumber: indexNumber.trim().toUpperCase() },
      attemptNumber: 1, startedAt, submittedAt, durationUsedSeconds: Math.max(0, Math.round((submittedAt - startedAt) / 1000)),
      answeredCount: g.answered, score: g.score, totalQuestions: g.total, percentage: g.percentage, shieldCount: 0, answers,
    });
    await clearActiveSession(course.slug);
    router.replace('/results');
  };

  useEffect(() => {
    if (stage === 'exam' && deadlineAt > 0 && remaining <= 0 && !submittedRef.current) {
      void finish();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, stage, deadlineAt]);

  const start = async () => {
    if (fullName.trim().length < 2) { setNameError('Enter your name.'); return; }
    const startAt = Date.now();
    const deadline = startAt + course.durationMinutes * 60000;
    setStartedAt(startAt); setDeadlineAt(deadline); setNow(startAt); setStage('exam');
    await saveActiveSession({ courseSlug: course.slug, startedAt: startAt, deadlineAt: deadline, answers: {}, attemptNumber: 1 });
  };

  const choose = (qid: number, key: OptionKey) => {
    const next = { ...answers, [qid]: key };
    setAnswers(next);
    if (deadlineAt) void saveActiveSession({ courseSlug: course.slug, startedAt, deadlineAt, answers: next, attemptNumber: 1 });
  };

  const confirmSubmit = () => {
    const answered = Object.keys(answers).length;
    Alert.alert('Submit quiz?', `${answered} of ${questions.length} answered. You cannot change answers after submitting.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Submit', onPress: () => { void finish(); } },
    ]);
  };

  const display = quizDisplay(course);

  if (stage === 'checkin') {
    return (
      <Screen>
        <TopBar title={display.code} backTo={`/quizzes/${course.year === 'year-1' ? 'level-100' : course.year === 'year-2' ? 'level-200' : 'level-300'}`} />
        <Text style={{ fontFamily: FONT.display, fontSize: 25, letterSpacing: -0.5, color: c.ink, marginTop: 4 }}>{display.title}</Text>
        <Text style={{ fontFamily: FONT.body, fontSize: 14, color: c.ink2, marginTop: 6 }}>{questions.length} questions · {course.durationMinutes} min · answers hide until you submit</Text>
        <Field label="Full name" value={fullName} onChangeText={setFullName} autoCapitalize="words" error={nameError} placeholder="Your name" />
        <Field label="Reference number (optional)" value={indexNumber} onChangeText={setIndexNumber} autoCapitalize="characters" placeholder="2094812" />
        <Card style={{ padding: 16, marginTop: 16 }}>
          {EXAM_RULES.map((rule) => (
            <Text key={rule} style={{ fontFamily: FONT.body, fontSize: 13.5, lineHeight: 20, color: c.ink2, marginBottom: 6 }}>· {rule}</Text>
          ))}
        </Card>
        <View style={{ marginTop: 18 }}><Btn label="Start quiz" onPress={() => { void start(); }} /></View>
      </Screen>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.paper }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 }}>
        <Text style={{ fontFamily: FONT.bold, fontSize: 15, color: c.ink }} numberOfLines={1}>{display.code}</Text>
        <Text style={{ fontFamily: FONT.heavy, fontSize: 15, color: remaining < 60000 ? c.danger : c.ink, fontVariant: ['tabular-nums'] }}>{formatCountdown(remaining)}</Text>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
        <Text style={{ fontFamily: FONT.body, fontSize: 13, color: c.muted, marginBottom: 10 }}>
          Page {page + 1} of {pageCount} · {Object.keys(answers).length} of {questions.length} answered
        </Text>
        {pageQuestions.map((q, idx) => (
          <Card key={q.id} style={{ padding: 16, marginBottom: 12 }}>
            <Text style={{ fontFamily: FONT.medium, fontSize: 15, lineHeight: 22, color: c.ink }}>{page * perPage + idx + 1}. {q.prompt}</Text>
            <View style={{ marginTop: 10, gap: 8 }}>
              {q.options.map((opt) => {
                const picked = answers[q.id] === opt.key;
                return (
                  <Pressable key={opt.key} onPress={() => choose(q.id, opt.key)} style={{ flexDirection: 'row', gap: 10, padding: 12, borderRadius: 14, backgroundColor: picked ? c.blueTint : c.field }}>
                    <Text style={{ fontFamily: FONT.bold, fontSize: 14, color: picked ? c.blueInk : c.ink }}>{opt.key}</Text>
                    <Text style={{ flex: 1, fontFamily: FONT.body, fontSize: 14.5, lineHeight: 21, color: c.ink }}>{opt.text}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingBottom: 16 }}>
        {page > 0 ? <View style={{ flex: 1 }}><Btn label="Previous" variant="secondary" onPress={() => setPage(page - 1)} /></View> : null}
        {page < pageCount - 1 ? (
          <View style={{ flex: 1 }}><Btn label="Next" onPress={() => setPage(page + 1)} /></View>
        ) : (
          <View style={{ flex: 1 }}><Btn label="Submit" onPress={confirmSubmit} /></View>
        )}
      </View>
    </SafeAreaView>
  );
}
