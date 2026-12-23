import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../lib/authContext';
import {
  Check,
  Download,
  Lock,
  RotateCcw,
  TimerOff,
} from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../../lib/icons';
import { Sheet } from '../../components/Sheet';
import { TopBar } from '../../components/TopBar';
import { useToast } from '../../components/Toast';
import { useStableTitle } from '../../components/DeviceStage';
import { AnswerReview } from '../components/AnswerReview';
import { ExamWorkspace } from '../components/ExamWorkspace';
import { EXAM_RULES, getCourseBySlug } from '../data/courses';
import {
  clearExamSession,
  countAnswered,
  countStudentAttempts,
  createExamSession,
  fetchCourseConfigs,
  formatDurationMinutes,
  formatDurationUsed,
  generateSubmissionRef,
  getOrderedQuestions,
  getRemainingMs,
  gradeAnswers,
  isUnlimitedAttempts,
  loadExamSession,
  recordSubmission,
  postSubmissionToServer,
  resolveCourseConfig,
  saveExamSession,
} from '../lib/examSession';
import { isSupabaseConfigured } from '../lib/supabaseRest';
import { useExamProtection } from '../lib/examProtection';
import { quizDisplay, semesterLabel } from '../lib/quizDisplay';
import { readProfile } from '../../lib/profile';
import type {
  CourseConfigMap,
  ExamSession,
  OptionKey,
  SubmissionRecord,
} from '../types/exam';

const FIVE_MINUTES_MS = 5 * 60 * 1000;
const ONE_MINUTE_MS = 60 * 1000;

function BackToQuizzes({ label = 'Back to quizzes' }: { label?: string }) {
  return (
    <Link to="/quizzes" className="btn btn-secondary btn-sm">
      {label}
    </Link>
  );
}

export function QuizPage() {
  const { slug } = useParams<{ slug: string }>();
  const { session: authSession, profile, updateProfile } = useAuth();
  const showToast = useToast();
  const course = useMemo(() => getCourseBySlug(slug), [slug]);
  const display = useMemo(() => (course ? quizDisplay(course) : null), [course]);
  const quizListFallback = course
    ? `/quizzes/${
        course.year === 'year-1'
          ? 'level-100'
          : course.year === 'year-2'
            ? 'level-200'
            : 'level-300'
      }/${course.semester}`
    : '/quizzes';

  const [configs, setConfigs] = useState<CourseConfigMap>({});
  const [session, setSession] = useState<ExamSession | null>(() =>
    course ? loadExamSession(course.slug) : null,
  );
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    session && session.status === 'active' ? getRemainingMs(session.deadlineAt) : 0,
  );

  const [fullName, setFullName] = useState(() => readProfile()?.fullName ?? '');
  const [indexNumber, setIndexNumber] = useState(() => readProfile()?.indexNumber ?? '');
  const [acceptedTimer, setAcceptedTimer] = useState(false);
  const [nameTouched, setNameTouched] = useState(false);
  const [indexTouched, setIndexTouched] = useState(false);
  const [checkInAttempted, setCheckInAttempted] = useState(false);
  const [checkingAttempts, setCheckingAttempts] = useState(false);
  const [attemptLimitError, setAttemptLimitError] = useState('');

  const [reviewOpen, setReviewOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [syncingSubmission, setSyncingSubmission] = useState(false);
  const [retryingSync, setRetryingSync] = useState(false);

  const nameId = useId();
  const indexId = useId();
  const warnedFiveRef = useRef(false);
  const warnedOneRef = useRef(false);

  const courseConfig = useMemo(
    () => (course ? resolveCourseConfig(course, configs) : null),
    [course, configs],
  );

  useStableTitle(display ? `${display.title} — Quizzes — KSBSA` : 'Quiz — KSBSA');

  useEffect(() => {
    void fetchCourseConfigs().then(setConfigs);
  }, []);

  const handleShieldTriggered = useCallback(() => {
    setSession((prev) => {
      if (!prev || prev.status !== 'active') return prev;
      const updated: ExamSession = { ...prev, shieldCount: (prev.shieldCount ?? 0) + 1 };
      saveExamSession(updated);
      return updated;
    });
  }, []);

  const { isShielded, dismissShield } = useExamProtection(
    session?.status === 'active',
    handleShieldTriggered,
  );

  useEffect(() => {
    if (!course) return;
    const loaded = loadExamSession(course.slug);
    setSession(loaded);
    setRemainingMs(loaded && loaded.status === 'active' ? getRemainingMs(loaded.deadlineAt) : 0);
    setReviewOpen(false);
    warnedFiveRef.current = false;
    warnedOneRef.current = false;
  }, [course]);

  useEffect(() => {
    if (!session || session.status !== 'active') return;

    const tick = () => {
      const left = getRemainingMs(session.deadlineAt);
      setRemainingMs(left);

      if (left <= FIVE_MINUTES_MS && left > ONE_MINUTE_MS && !warnedFiveRef.current) {
        warnedFiveRef.current = true;
      }
      if (left <= ONE_MINUTE_MS && left > 0 && !warnedOneRef.current) {
        warnedOneRef.current = true;
      }
      if (left <= 0) {
        setSession((prev) => {
          if (!prev || prev.status !== 'active') return prev;
          const expired: ExamSession = { ...prev, status: 'expired' };
          saveExamSession(expired);
          return expired;
        });
      }
    };

    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [session?.status, session?.deadlineAt]);

  useEffect(() => {
    if (session?.status !== 'active') return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [session?.status]);

  const handleSelectOption = useCallback((questionId: number, originalKey: OptionKey) => {
    setSession((prev) => {
      if (!prev || prev.status !== 'active') return prev;
      if (Date.now() >= prev.deadlineAt) {
        const expired: ExamSession = { ...prev, status: 'expired' };
        saveExamSession(expired);
        return expired;
      }
      const next: ExamSession = {
        ...prev,
        answers: { ...prev.answers, [questionId]: originalKey },
      };
      saveExamSession(next);
      return next;
    });
  }, []);

  const handleGoToQuestion = useCallback(
    (nextIndex: number) => {
      if (!course) return;
      const clamped = Math.max(0, Math.min(course.questions.length - 1, nextIndex));
      setSession((prev) => {
        if (!prev || prev.status !== 'active') return prev;
        const updated: ExamSession = { ...prev, currentPage: clamped };
        saveExamSession(updated);
        return updated;
      });
    },
    [course],
  );

  const handleConfirmSubmit = useCallback(() => {
    if (!course || !courseConfig || !session || session.status !== 'active') return;

    const now = Date.now();
    if (now >= session.deadlineAt) {
      const expired: ExamSession = { ...session, status: 'expired' };
      saveExamSession(expired);
      setSession(expired);
      return;
    }

    const submissionRef = generateSubmissionRef(course.slug);
    const { score, totalQuestions, percentage } = gradeAnswers(course.questions, session.answers);

    const submitted: ExamSession = {
      ...session,
      status: 'submitted',
      submittedAt: now,
      submissionRef,
      score,
      totalQuestions,
      percentage,
      scoreReleaseAtSubmit: courseConfig.scoreRelease,
      syncStatus: 'pending',
    };
    saveExamSession(submitted);
    setSession(submitted);

    const record: SubmissionRecord = {
      submissionRef,
      courseSlug: course.slug,
      courseTitle: course.title,
      student: session.student,
      attemptNumber: session.attemptNumber ?? 1,
      startedAt: session.startedAt,
      submittedAt: now,
      durationUsedSeconds: Math.max(1, Math.round((now - session.startedAt) / 1000)),
      answeredCount: countAnswered(session.answers),
      score,
      totalQuestions,
      percentage,
      shieldCount: session.shieldCount ?? 0,
      answers: session.answers,
    };

    setSyncingSubmission(true);
    void recordSubmission(record)
      .then((ok) => {
        setSession((current) => {
          if (!current || current.submissionRef !== submissionRef) return current;
          const updated: ExamSession = { ...current, syncStatus: ok ? 'synced' : 'pending' };
          saveExamSession(updated);
          return updated;
        });
      })
      .finally(() => setSyncingSubmission(false));
  }, [course, courseConfig, session]);

  const handleRetrySync = async () => {
    if (!course || !session || session.status !== 'submitted' || !session.submittedAt || !session.submissionRef) {
      return;
    }
    setRetryingSync(true);
    try {
      const grade =
        typeof session.score === 'number'
          ? {
              score: session.score,
              totalQuestions: session.totalQuestions ?? course.questions.length,
              percentage: session.percentage ?? 0,
            }
          : gradeAnswers(course.questions, session.answers);

      const ok = await postSubmissionToServer({
        submissionRef: session.submissionRef,
        courseSlug: course.slug,
        courseTitle: course.title,
        student: session.student,
        attemptNumber: session.attemptNumber ?? 1,
        startedAt: session.startedAt,
        submittedAt: session.submittedAt,
        durationUsedSeconds: Math.max(1, Math.round((session.submittedAt - session.startedAt) / 1000)),
        answeredCount: countAnswered(session.answers),
        score: grade.score,
        totalQuestions: grade.totalQuestions,
        percentage: grade.percentage,
        shieldCount: session.shieldCount ?? 0,
        answers: session.answers,
      });

      if (ok) {
        const updated: ExamSession = { ...session, syncStatus: 'synced' };
        saveExamSession(updated);
        setSession(updated);
      }
    } finally {
      setRetryingSync(false);
    }
  };

  const handleRetake = async () => {
    if (!course || !session || !courseConfig) return;
    const priorAttempts = await countStudentAttempts(
      course.slug,
      session.student.indexNumber,
      session.student.fullName,
    );
    if (!isUnlimitedAttempts(courseConfig.maxAttempts) && priorAttempts >= courseConfig.maxAttempts) return;
    clearExamSession(course.slug);
    const fresh = createExamSession(
      course,
      session.student,
      courseConfig.durationMinutes,
      priorAttempts + 1,
    );
    warnedFiveRef.current = false;
    warnedOneRef.current = false;
    setReviewOpen(false);
    setSession(fresh);
    setRemainingMs(getRemainingMs(fresh.deadlineAt));
  };

  if (!course || !courseConfig || !display) {
    return (
      <div className="page">
        <TopBar title="Quiz" backTo={quizListFallback} />
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <Lock size={30} strokeWidth={ICON_STROKE} className="text-ink" aria-hidden="true" />
          <h1 className="mt-4 font-display text-[22px] font-bold tracking-[-0.025em] text-ink">
            Quiz not found
          </h1>
          <p className="mt-1 text-[13px] text-muted">This quiz may have been removed.</p>
          <div className="mt-5">
            <BackToQuizzes />
          </div>
        </div>
      </div>
    );
  }

  /* ── Check-in / briefing ───────────────────────────────────────────── */

  if (!session) {
    if (!courseConfig.isOpen) {
      return (
        <div className="page">
          <TopBar title="Quiz" backTo={quizListFallback} />
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <Lock size={30} strokeWidth={ICON_STROKE} className="text-ink" aria-hidden="true" />
            <h1 className="mt-4 font-display text-[22px] font-bold tracking-[-0.025em] text-ink">
              This quiz is closed
            </h1>
            <p className="mt-1 max-w-[280px] text-[13px] leading-relaxed text-muted">
              {display.title} is not open for attempts right now.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <BackToQuizzes />
              <Link to="/quizzes/results" className="btn btn-secondary btn-sm">
                Check results
              </Link>
            </div>
          </div>
        </div>
      );
    }

    const nameValid = fullName.trim().length >= 2;
    const trimmedIndex = indexNumber.trim();
    const indexValid = trimmedIndex === '' || /^[A-Za-z0-9-]{5,15}$/.test(trimmedIndex);
    const showNameError = (nameTouched || checkInAttempted) && !nameValid;
    const showIndexError = (indexTouched || checkInAttempted) && !indexValid;

    const handleStart = async (event: FormEvent) => {
      event.preventDefault();
      setCheckInAttempted(true);
      setAttemptLimitError('');
      if (!nameValid || !indexValid || !acceptedTimer) return;

      const normalizedIndex = indexNumber.trim().toUpperCase();
      const trimmedName = fullName.trim();
      setCheckingAttempts(true);
      try {
        const priorAttempts = await countStudentAttempts(course.slug, normalizedIndex, trimmedName);
        if (!isUnlimitedAttempts(courseConfig.maxAttempts) && priorAttempts >= courseConfig.maxAttempts) {
          setAttemptLimitError(
            `You've used all ${courseConfig.maxAttempts} attempts for this quiz.`,
          );
          return;
        }
        // Keep the profile identity in step with the check-in so "My results" always finds these attempts.
        if (profile && (profile.fullName !== trimmedName || profile.indexNumber !== normalizedIndex)) {
          updateProfile({ fullName: trimmedName, indexNumber: normalizedIndex });
        }
        const created = createExamSession(
          course,
          {
            fullName: trimmedName,
            indexNumber: normalizedIndex,
            email: authSession?.email?.trim().toLowerCase() || undefined,
          },
          courseConfig.durationMinutes,
          priorAttempts + 1,
        );
        setSession(created);
        setRemainingMs(getRemainingMs(created.deadlineAt));
      } finally {
        setCheckingAttempts(false);
      }
    };

    return (
      <div className="page">
        <TopBar title="Quiz" backTo={quizListFallback} />

        <div className="page-scroll page-enter">
          <div className="px-5 pb-6">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1.5">
              <span className="font-display text-[13px] leading-none font-extrabold tracking-[0.01em] text-blue-ink">
                {display.code}
              </span>
              <span className="meta">{semesterLabel(course.semester)}</span>
            </div>

            <h1 className="mt-3 font-display text-[26px] leading-[1.16] font-bold tracking-[-0.025em] text-ink">
              {display.title}
            </h1>
            {course.sourceLabel && (
              <p className="mt-1.5 text-[13px] text-muted">{course.sourceLabel}</p>
            )}

            <p className="mt-4 text-[13px] text-ink-2 tabular-nums">
              {course.questions.length} questions · {formatDurationMinutes(courseConfig.durationMinutes)} ·{' '}
              {isUnlimitedAttempts(courseConfig.maxAttempts)
                ? 'Unlimited attempts'
                : `${courseConfig.maxAttempts} attempts`}
            </p>

            <ul aria-label="Quiz rules" className="mt-6 space-y-2.5">
              {EXAM_RULES.map((rule) => (
                <li key={rule} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink-2">
                  <span
                    aria-hidden="true"
                    className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-muted"
                  />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>

            <form id="quiz-checkin-form" onSubmit={handleStart} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor={nameId} className="mb-1.5 block px-1 text-[13px] font-semibold text-ink">
                  Name
                </label>
                <input
                  id={nameId}
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  onBlur={() => setNameTouched(true)}
                  aria-invalid={showNameError ? 'true' : 'false'}
                  placeholder="Kwame Mensah"
                  className="field-input"
                />
                {showNameError && (
                  <p className="mt-1.5 px-1 text-[13px] font-medium text-[var(--danger)]">
                    Enter your name.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={indexId} className="mb-1.5 block px-1 text-[13px] font-semibold text-ink">
                  Reference number <span className="font-normal text-muted">(optional)</span>
                </label>
                <input
                  id={indexId}
                  type="text"
                  autoComplete="off"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  value={indexNumber}
                  onChange={(event) => {
                    setIndexNumber(event.target.value);
                    setAttemptLimitError('');
                  }}
                  onBlur={() => setIndexTouched(true)}
                  aria-invalid={showIndexError ? 'true' : 'false'}
                  placeholder="2094812"
                  className="field-input uppercase placeholder:normal-case"
                />
                {showIndexError && (
                  <p className="mt-1.5 px-1 text-[13px] font-medium text-[var(--danger)]">
                    Enter a valid reference number (5–15 letters or digits) or leave blank.
                  </p>
                )}
              </div>

              <label className="flex cursor-pointer items-start gap-3 pt-1">
                <input
                  type="checkbox"
                  checked={acceptedTimer}
                  onChange={(event) => setAcceptedTimer(event.target.checked)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full border-2 border-[var(--line-strong)] bg-surface text-transparent transition-colors peer-checked:border-[var(--blue)] peer-checked:bg-[var(--blue)] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--blue-tint)]"
                >
                  <Check size={13} strokeWidth={3} />
                </span>
                <span className="text-[13.5px] leading-relaxed font-medium text-ink-2">
                  Start the timer now — it does not pause.
                </span>
              </label>
              {checkInAttempted && !acceptedTimer && (
                <p className="px-1 text-[13px] font-medium text-[var(--danger)]">
                  Confirm the timer to continue.
                </p>
              )}

              {attemptLimitError && (
                <p className="rounded-[18px] bg-[#fbe4e2] px-4 py-3 text-[13px] font-medium text-[#b3261e]">
                  {attemptLimitError}{' '}
                  <Link to="/quizzes/results" className="font-semibold underline underline-offset-2">
                    View your results
                  </Link>
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="dock">
          <button
            type="submit"
            form="quiz-checkin-form"
            disabled={checkingAttempts}
            className="btn btn-primary btn-block"
          >
            {checkingAttempts ? 'Starting…' : 'Start quiz'}
          </button>
        </div>
      </div>
    );
  }

  /* ── Active exam ───────────────────────────────────────────────────── */

  if (session.status === 'active') {
    return (
      <div className="page">
        <ExamWorkspace
          course={course}
          config={courseConfig}
          session={session}
          remainingMs={remainingMs}
          isShielded={isShielded}
          dismissShield={dismissShield}
          onSelectOption={handleSelectOption}
          onGoToQuestion={handleGoToQuestion}
          onConfirmSubmit={handleConfirmSubmit}
        />
      </div>
    );
  }

  /* ── Submitted result ──────────────────────────────────────────────── */

  if (session.status === 'submitted') {
    const answeredCount = countAnswered(session.answers);
    const attemptNumber = session.attemptNumber ?? 1;
    const unlimited = isUnlimitedAttempts(courseConfig.maxAttempts);
    const canRetake = (unlimited || attemptNumber < courseConfig.maxAttempts) && courseConfig.isOpen;
    const scoreVisible = courseConfig.scoreRelease === 'immediate';
    const grade =
      typeof session.score === 'number'
        ? {
            score: session.score,
            totalQuestions: session.totalQuestions ?? course.questions.length,
            percentage: session.percentage ?? 0,
          }
        : gradeAnswers(course.questions, session.answers);

    const pct = Math.max(0, Math.min(100, grade.percentage));
    const bandBg =
      pct >= 70 ? 'bg-[#edf9f0]' : pct >= 50 ? 'bg-[#ecf2fc]' : 'bg-[#fdf0ef]';
    const bandText =
      pct >= 70 ? 'text-[#1f7a4d]' : pct >= 50 ? 'text-[#004aad]' : 'text-[#b3261e]';
    const bandBar =
      pct >= 70 ? 'bg-[#1f7a4d]' : pct >= 50 ? 'bg-blue' : 'bg-[#b3261e]';
    const bandLabel =
      pct >= 70 ? 'Distinction band' : pct >= 50 ? 'Pass band' : 'Review advised';

    const stats: { label: string; value: string; wide?: boolean; accent?: boolean }[] = [
      { label: 'Name', value: session.student.fullName },
      { label: 'Reference', value: session.student.indexNumber || '—' },
      { label: 'Answered', value: `${answeredCount} of ${grade.totalQuestions}` },
      {
        label: 'Time taken',
        value: session.submittedAt
          ? formatDurationUsed(session.startedAt, session.submittedAt)
          : '—',
      },
      { label: 'Receipt ID', value: session.submissionRef ?? '—', wide: true, accent: true },
    ];

    const handleDownloadPdf = async () => {
      if (downloadingPdf) return;
      setDownloadingPdf(true);
      try {
        const { downloadResultReceiptPdf } = await import('../lib/receiptPdf');
        const outcome = await downloadResultReceiptPdf({
          submissionRef: session.submissionRef ?? course.slug,
          courseTitle: course.title,
          studentName: session.student.fullName,
          indexNumber: session.student.indexNumber,
          attemptNumber,
          maxAttempts: unlimited ? undefined : courseConfig.maxAttempts,
          answeredCount,
          totalQuestions: grade.totalQuestions,
          durationUsedLabel: session.submittedAt
            ? formatDurationUsed(session.startedAt, session.submittedAt)
            : '—',
          submittedAt: session.submittedAt ?? Date.now(),
          scoreVisible,
          score: grade.score,
          percentage: grade.percentage,
        });
        if (outcome === 'saved') showToast('Result slip saved as PDF');
        else if (outcome === 'browser') showToast('Downloading result slip…');
      } catch {
        showToast('Could not generate PDF. Try again.');
      } finally {
        setDownloadingPdf(false);
      }
    };

    return (
      <div className="page">
        <TopBar title="Result" backTo={quizListFallback} />

        <div className="page-scroll page-enter">
          <div className="px-5 pb-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-blue-tint px-2.5 py-1 font-display text-[12px] leading-none font-extrabold tracking-[0.01em] text-blue-ink">
                {display.code}
              </span>
              <span className="meta">
                {unlimited
                  ? `Attempt ${attemptNumber}`
                  : `Attempt ${attemptNumber} of ${courseConfig.maxAttempts}`}
              </span>
            </div>

            <h1 className="mt-3 font-display text-[24px] leading-[1.16] font-extrabold tracking-[-0.025em] text-ink">
              {display.title}
            </h1>

            {/* Focal Score Card matching web & PDF */}
            {scoreVisible ? (
              <div className={`mt-5 rounded-[22px] p-5 ${bandBg}`}>
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#5c584f]">
                      Final score
                    </p>
                    <p className="mt-1 font-display text-[48px] leading-[0.95] font-black tracking-[-0.045em] text-[#15171c] tabular-nums">
                      {grade.score}
                      <span className="text-[20px] font-bold tracking-[-0.02em] text-[#5c584f]">
                        {' '}/ {grade.totalQuestions}
                      </span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-display text-[26px] leading-none font-extrabold tabular-nums ${bandText}`}>
                      {pct}%
                    </p>
                    <p className={`mt-1 text-[10.5px] font-bold uppercase tracking-[0.05em] ${bandText}`}>
                      {bandLabel}
                    </p>
                  </div>
                </div>
                <div
                  role="progressbar"
                  aria-label="Score percentage"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={pct}
                  className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white"
                >
                  <div
                    className={`h-full rounded-full ${bandBar}`}
                    style={{ width: `${pct > 0 ? Math.max(4, pct) : 0}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-[22px] bg-tile p-5">
                <p className="text-[15px] font-bold text-ink">Submission recorded</p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">
                  Your score will appear in Results once it is released.
                </p>
              </div>
            )}

            {session.syncStatus === 'pending' && !syncingSubmission && isSupabaseConfigured() && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-[18px] bg-[#fdf1dc] px-4 py-3 text-[13px] font-semibold text-[#8a5408]">
                <span>Waiting to sync with the server.</span>
                <button
                  type="button"
                  disabled={retryingSync}
                  onClick={() => void handleRetrySync()}
                  className="font-bold text-blue-ink underline underline-offset-2"
                >
                  {retryingSync ? 'Syncing…' : 'Retry'}
                </button>
              </div>
            )}

            {/* Zero-divider Rounded Metadata Tiles */}
            <dl className="mt-4 grid grid-cols-2 gap-2.5">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className={`rounded-[18px] bg-tile px-3.5 py-3 ${stat.wide ? 'col-span-2' : ''}`}
                >
                  <dt className="text-[11px] font-bold uppercase tracking-[0.05em] text-muted">
                    {stat.label}
                  </dt>
                  <dd
                    className={`mt-1 truncate text-[14px] font-bold tabular-nums ${
                      stat.accent ? 'text-blue-ink' : 'text-ink'
                    }`}
                  >
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            {!isSupabaseConfigured() && (
              <p className="mt-3 text-[12px] text-muted">Saved on this device.</p>
            )}

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                className="btn btn-primary btn-block"
                disabled={downloadingPdf}
                onClick={() => void handleDownloadPdf()}
              >
                <Download size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
                <span>{downloadingPdf ? 'Preparing PDF…' : 'Download PDF slip'}</span>
              </button>

              {scoreVisible && (
                <button
                  type="button"
                  className="btn btn-secondary btn-block"
                  onClick={() => setReviewOpen(true)}
                >
                  Review answers
                </button>
              )}

              {canRetake && (
                <button
                  type="button"
                  className="btn btn-secondary btn-block"
                  onClick={() => void handleRetake()}
                >
                  <RotateCcw size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
                  <span>
                    {unlimited
                      ? `Try again (attempt ${attemptNumber + 1})`
                      : `Retake quiz (attempt ${attemptNumber + 1} of ${courseConfig.maxAttempts})`}
                  </span>
                </button>
              )}

              <Link to="/quizzes/results" className="btn btn-ghost btn-block">
                All results
              </Link>
            </div>
          </div>
        </div>

        <Sheet open={reviewOpen} onClose={() => setReviewOpen(false)} title="Answer review">
          <AnswerReview
            questions={getOrderedQuestions(course, session)}
            answers={session.answers}
            optionOrders={session.optionOrders}
          />
        </Sheet>
      </div>
    );
  }

  /* ── Expired (00:00 before submission) ─────────────────────────────── */

  const attemptNumber = session.attemptNumber ?? 1;
  const canRetake = attemptNumber < courseConfig.maxAttempts && courseConfig.isOpen;

  return (
    <div className="page">
      <TopBar title="Quiz" backTo="/quizzes" />
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <TimerOff size={32} strokeWidth={ICON_STROKE} className="text-[#b3261e]" aria-hidden="true" />
        <p className="mt-4 font-display text-[13px] font-extrabold tracking-[0.04em] text-[#b3261e] uppercase tabular-nums">
          00:00 · Time expired
        </p>
        <h1 className="mt-2 font-display text-[24px] font-bold tracking-[-0.025em] text-ink">
          Submission not accepted
        </h1>
        <p className="mt-2 max-w-[300px] text-[13.5px] leading-relaxed text-muted">
          The {formatDurationMinutes(courseConfig.durationMinutes)} limit for {display.title} ended
          before you submitted.
        </p>
        <div className="mt-6 flex w-full max-w-[280px] flex-col gap-2.5">
          {canRetake && (
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => void handleRetake()}
            >
              <RotateCcw size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              <span>
                Retake quiz (attempt {attemptNumber + 1} of {courseConfig.maxAttempts})
              </span>
            </button>
          )}
          <Link to="/quizzes" className="btn btn-secondary btn-block">
            Back to quizzes
          </Link>
        </div>
      </div>
    </div>
  );
}
