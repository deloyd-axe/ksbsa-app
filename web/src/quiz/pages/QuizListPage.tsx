import { Link, useParams } from 'react-router-dom';
import { CircleAlert, ListChecks } from 'lucide-react';
import { ICON_STROKE } from '../../lib/icons';
import { EmptyState } from '../../components/EmptyState';
import { TopBar } from '../../components/TopBar';
import { useStableTitle } from '../../components/DeviceStage';
import { QuizRow } from '../components/QuizRow';
import { COURSES } from '../data/courses';
import { getQuizLevel, getQuizSemester, QUIZ_SEMESTERS } from '../lib/quizDisplay';

export function QuizListPage() {
  const { level: levelParam, semester: semesterParam } = useParams<{
    level: string;
    semester: string;
  }>();
  const level = getQuizLevel(levelParam);
  const semester = getQuizSemester(semesterParam);

  useStableTitle(
    level && semester
      ? `${level.label} · ${semester.label} quizzes — KSBSA`
      : 'Quizzes — KSBSA',
  );

  if (!level || !semester) {
    return (
      <div className="page">
        <TopBar title="Quizzes" backTo="/quizzes" />
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <CircleAlert size={30} strokeWidth={ICON_STROKE} className="text-ink" aria-hidden="true" />
          <h1 className="mt-4 font-display text-[22px] font-bold tracking-[-0.025em] text-ink">
            Nothing to show here
          </h1>
          <Link to="/quizzes" className="btn btn-secondary btn-sm mt-5">
            Back to quizzes
          </Link>
        </div>
      </div>
    );
  }

  const levelQuizzes = COURSES.filter((course) => course.year === level.year);
  const quizzes = levelQuizzes.filter((course) => course.semester === semester.id);
  const otherSemesters = QUIZ_SEMESTERS.filter(
    (item) => item.id !== semester.id && levelQuizzes.some((course) => course.semester === item.id),
  );

  return (
    <div className="page">
      <TopBar title={level.label} backTo={`/quizzes/${level.id}`} />

      <div className="page-scroll page-enter">
        <div className="px-5 pb-6">
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="screen-title">{semester.label}</h1>
            {quizzes.length > 0 && (
              <span className="meta">
                {quizzes.length} {quizzes.length === 1 ? 'quiz' : 'quizzes'}
              </span>
            )}
          </div>

          {quizzes.length === 0 ? (
            <EmptyState
              icon={ListChecks}
              title="No quizzes yet"
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  {otherSemesters.map((item) => (
                    <Link
                      key={item.id}
                      to={`/quizzes/${level.id}/${item.id}`}
                      className="btn btn-secondary btn-sm"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link to="/quizzes" className="btn btn-secondary btn-sm">
                    All levels
                  </Link>
                </div>
              }
            />
          ) : (
            <div className="sheet-card divide-line mt-4">
              {quizzes.map((course) => (
                <QuizRow key={course.slug} course={course} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
