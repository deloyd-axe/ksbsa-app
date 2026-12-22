import { Link, useParams } from 'react-router-dom';
import { ChevronRight, CircleAlert } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../../lib/icons';
import { TopBar } from '../../components/TopBar';
import { useStableTitle } from '../../components/DeviceStage';
import { COURSES } from '../data/courses';
import { getQuizLevel, QUIZ_SEMESTERS } from '../lib/quizDisplay';

export function QuizSemestersPage() {
  const { level: levelParam } = useParams<{ level: string }>();
  const level = getQuizLevel(levelParam);

  useStableTitle(level ? `${level.label} quizzes — KSBSA` : 'Quizzes — KSBSA');

  if (!level) {
    return (
      <div className="page">
        <TopBar title="Quizzes" backTo="/quizzes" />
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <CircleAlert size={30} strokeWidth={ICON_STROKE} className="text-ink" aria-hidden="true" />
          <h1 className="mt-4 font-display text-[22px] font-bold tracking-[-0.025em] text-ink">
            Level not found
          </h1>
          <Link to="/quizzes" className="btn btn-secondary btn-sm mt-5">
            Back to quizzes
          </Link>
        </div>
      </div>
    );
  }

  const quizzes = COURSES.filter((course) => course.year === level.year);

  return (
    <div className="page">
      <TopBar title="Quizzes" backTo="/quizzes" />

      <div className="page-scroll page-enter">
        <div className="px-5 pb-6">
          <h1 className="screen-title">{level.label}</h1>
          {quizzes.length > 0 && (
            <p className="mt-1 text-[13px] text-muted">
              {quizzes.length} {quizzes.length === 1 ? 'quiz' : 'quizzes'}
            </p>
          )}

          <div className="sheet-card divide-line mt-5">
            {QUIZ_SEMESTERS.map((semester) => {
              const count = quizzes.filter((course) => course.semester === semester.id).length;
              return (
                <Link
                  key={semester.id}
                  to={`/quizzes/${level.id}/${semester.id}`}
                  className="course-row"
                >
                  <span className="min-w-0 flex-1 font-display text-[19px] leading-tight font-bold tracking-[-0.02em] text-ink">
                    {semester.label}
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
