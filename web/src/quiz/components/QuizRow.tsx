import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../../lib/icons';
import { quizDisplay } from '../lib/quizDisplay';
import type { CourseQuiz } from '../types/exam';

export function quizDurationLabel(minutes: number): string {
  return minutes >= 60 && minutes % 60 === 0 ? `${minutes / 60} hr` : `${minutes} min`;
}

export function QuizRow({ course }: { course: CourseQuiz }) {
  const display = quizDisplay(course);

  return (
    <Link to={`/quiz/${course.slug}`} className="course-row">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="course-code">{display.code}</span>
          <span className="course-title">{display.title}</span>
        </p>
        <p className="course-meta">
          {course.questions.length} questions · {quizDurationLabel(course.durationMinutes)}
        </p>
      </div>
      <span className="course-side">
        <ChevronRight size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
      </span>
    </Link>
  );
}
