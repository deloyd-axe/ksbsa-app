
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COURSES, getCourseBySlug, EXAM_RULES } from './data/courses';
import { QUIZ_LEVELS, QUIZ_SEMESTERS, quizDisplay, getQuizLevel, getQuizSemester } from './quizDisplay';
import type { CourseQuiz, OptionKey, QuizQuestion, ScoreReleaseMode } from './examTypes';

export { COURSES, getCourseBySlug, EXAM_RULES, QUIZ_LEVELS, QUIZ_SEMESTERS, quizDisplay, getQuizLevel, getQuizSemester };

export interface SubmissionRecord {
  submissionRef: string; courseSlug: string; courseTitle: string;
  student: { fullName: string; indexNumber: string };
  attemptNumber: number; startedAt: number; submittedAt: number; durationUsedSeconds: number;
  answeredCount: number; score: number; totalQuestions: number; percentage: number; shieldCount: number;
  answers: Record<number, OptionKey>;
}

const SUBMISSIONS_KEY = 'ksb_exam_submissions_v1';
const SESSION_PREFIX = 'ksb_exam_session_v1:';

export async function readSubmissions(): Promise<SubmissionRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(SUBMISSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SubmissionRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

export async function writeSubmissions(list: SubmissionRecord[]): Promise<void> {
  await AsyncStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(list.slice(0, 120)));
}

export async function addSubmission(record: SubmissionRecord): Promise<void> {
  const list = await readSubmissions();
  list.unshift(record);
  await writeSubmissions(list);
}

export function grade(course: CourseQuiz, answers: Record<number, OptionKey>) {
  let score = 0; let answered = 0;
  for (const q of course.questions) {
    const a = answers[q.id];
    if (a) answered += 1;
    if (a === q.correctOption) score += 1;
  }
  const total = course.questions.length;
  return { score, answered, total, percentage: total ? Math.round((score / total) * 100) : 0 };
}

export function makeRef(slug: string): string {
  return `${slug.slice(0, 4).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export interface ActiveSession { courseSlug: string; startedAt: number; deadlineAt: number; answers: Record<number, OptionKey>; attemptNumber: number }

export async function loadActiveSession(slug: string): Promise<ActiveSession | null> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_PREFIX + slug);
    return raw ? (JSON.parse(raw) as ActiveSession) : null;
  } catch { return null; }
}

export async function saveActiveSession(session: ActiveSession): Promise<void> {
  await AsyncStorage.setItem(SESSION_PREFIX + session.courseSlug, JSON.stringify(session));
}

export async function clearActiveSession(slug: string): Promise<void> {
  await AsyncStorage.removeItem(SESSION_PREFIX + slug);
}

export type { CourseQuiz, OptionKey, QuizQuestion, ScoreReleaseMode };
