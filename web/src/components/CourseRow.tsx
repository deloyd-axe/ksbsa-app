import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { formatSpecializationList } from '../lib/constants';
import type { Course } from '../lib/types';

interface CourseRowProps {
  course: Course;
  showSpecializations?: boolean;
}

export function CourseRow({ course, showSpecializations = false }: CourseRowProps) {
  const specializationText =
    showSpecializations && course.specializations.length > 0
      ? formatSpecializationList(course.specializations)
      : '';

  return (
    <Link to={`/course/${course.slug}`} className="course-row">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          {course.code && <span className="course-code">{course.code}</span>}
          <span className="course-title">{course.title}</span>
        </p>
        <p className="course-meta">
          {course.lecturer || 'Lecturer TBA'}
          {specializationText ? ` · ${specializationText}` : ''}
        </p>
      </div>
      <span className="course-side">
        <span className="course-count">
          {course.materialCount === 0 && course.pastQuestionCount === 0
            ? 'No files'
            : `${course.materialCount} ${course.materialCount === 1 ? 'file' : 'files'}`}
        </span>
        <ChevronRight size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
      </span>
    </Link>
  );
}
