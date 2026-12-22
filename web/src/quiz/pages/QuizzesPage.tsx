import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Timer } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../../lib/icons';
import { useStableTitle } from '../../components/DeviceStage';
import { COURSES } from '../data/courses';
import { formatCountdown, getRemainingMs, loadExamSession } from '../lib/examSession';
import { QUIZ_LEVELS, quizDisplay } from '../lib/quizDisplay';
import type { CourseQuiz } from '../types/exam';

export function QuizzesPage() {
  useStableTitle('Quizzes — KSBSA');

  const activeSessions = useMemo(
    () =>
      COURSES.map((course) => ({ course, session: loadExamSession(course.slug) })).filter(
        (entry): entry is { course: CourseQuiz; session: NonNullable<ReturnType<typeof loadExamSession>> } =>
          Boolean(entry.session && entry.session.status === 'active'),
      ),
    [],
  );

  return (
    <div className="page">
      <div
        className="flex items-center justify-between gap-3 px-5"
        style={{ paddingTop: 'calc(var(--safe-top) + 10px)' }}
      >
        <h1 className="screen-title">Quizzes</h1>
        <Link to="/quizzes/results" className="text-btn">
          Results
        </Link>
      </div>

      <div className="page-scroll page-enter mt-5">
        <div className="px-5 pb-6">
          {activeSessions.length > 0 && (
            <div className="mb-5 space-y-2.5">
              {activeSessions.map(({ course, session }) => {
                const display = quizDisplay(course);
                const left = getRemainingMs(session.deadlineAt);
                return (
                  <Link
                    key={course.slug}
                    to={`/quiz/${course.slug}`}
                    className="flex items-center gap-3 rounded-[20px] bg-tile p-3.5 active:scale-[0.99]"
                  >
                    <Timer size={ICON_SIZE} strokeWidth={ICON_STROKE} className="shrink-0 text-ink" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-semibold text-ink">
                        Resume {display.title}
                      </span>
                      <span className="mt-0.5 block text-[13px] font-medium text-ink-2 tabular-nums">
                        {formatCountdown(left)} remaining · Attempt {session.attemptNumber}
                      </span>
                    </span>
                    <ChevronRight size={ICON_SIZE} strokeWidth={ICON_STROKE} className="shrink-0 text-ink-2" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          )}

          <div className="sheet-card divide-line">
            {QUIZ_LEVELS.map((level) => {
              const count = COURSES.filter((course) => course.year === level.year).length;
              return (
                <Link key={level.id} to={`/quizzes/${level.id}`} className="course-row">
                  <span className="min-w-0 flex-1 font-display text-[19px] leading-tight font-bold tracking-[-0.02em] text-ink">
                    {level.label}
                  </span>
                  <span className="course-side">
                    <span className="course-count">
                      {count > 0 ? `${count} ${count === 1 ? 'quiz' : 'quizzes'}` : 'No quizzes yet'}
                    </span>
                    <ChevronRight size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
