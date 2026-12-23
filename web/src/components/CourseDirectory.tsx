import { useSearchParams } from 'react-router-dom';
import { COURSE_SCOPES, SEMESTERS, SPECIALIZATIONS } from '../lib/constants';
import { levelLabel } from '../lib/format';
import type { AcademicLevel, Course } from '../lib/types';
import { CourseRow } from './CourseRow';

interface CourseDirectoryProps {
  courses: Course[];
  level: AcademicLevel;
  loading: boolean;
  error: string;
  onRetry?: () => void;
}

export function CourseDirectory({ courses, level, loading, error, onRetry }: CourseDirectoryProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTrack = searchParams.get('track');
  const selectedTrack =
    level === 'level-300' && SPECIALIZATIONS.some((s) => s.id === rawTrack)
      ? (rawTrack as string)
      : 'all';
  const setSelectedTrack = (next: string) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        if (next === 'all') params.delete('track');
        else params.set('track', next);
        return params;
      },
      { replace: true },
    );
  };

  if (loading) {
    return (
      <div className="sheet-card" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="divide-line">
            <div className="px-4 py-3.5">
              <div className="skeleton h-3.5 w-24" />
              <div className="skeleton mt-2 h-4 w-3/4" />
              <div className="skeleton mt-2 h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-6 text-center">
        <p className="text-sm font-semibold text-ink">{error}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn btn-secondary btn-sm mt-4">
            Try again
          </button>
        )}
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted">
        No courses for {levelLabel(level)} yet.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {level === 'level-300' && (
        <div
          role="group"
          aria-label="Filter by specialization"
          className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5"
        >
          {[{ id: 'all', label: 'All tracks' }, ...SPECIALIZATIONS].map((spec) => (
            <button
              key={spec.id}
              type="button"
              className="chip"
              aria-pressed={selectedTrack === spec.id}
              onClick={() => setSelectedTrack(spec.id)}
            >
              {spec.label}
            </button>
          ))}
        </div>
      )}

      {SEMESTERS.map((sem) => {
        const semCourses = courses.filter((c) => c.semester === sem.id);

        return (
          <section key={sem.id} aria-labelledby={`semester-${sem.id}`}>
            <div className="mb-2 flex items-baseline justify-between px-1">
              <h3 id={`semester-${sem.id}`} className="section-title">
                {sem.label}
              </h3>
              <span className="meta">
                {semCourses.length} {semCourses.length === 1 ? 'course' : 'courses'}
              </span>
            </div>

            {semCourses.length === 0 ? (
              <p className="py-4 text-sm text-muted">No courses in {sem.label} yet.</p>
            ) : level === 'level-300' ? (
              <div className="space-y-5">
                {COURSE_SCOPES.map((scope) => {
                  const group = semCourses.filter((c) => {
                    if (c.courseScope !== scope.id) return false;
                    if (selectedTrack === 'all') return true;
                    if (c.courseScope === 'core') return true;
                    return c.specializations.includes(selectedTrack);
                  });
                  if (group.length === 0) return null;

                  const isGroupedElectives = scope.id === 'elective' && selectedTrack === 'all';

                  return (
                    <div key={scope.id}>
                      <p className="mb-2 px-1 text-[13px] font-bold text-blue-ink">{scope.label}</p>

                      {isGroupedElectives ? (
                        <div className="space-y-4">
                          {SPECIALIZATIONS.map((spec) => {
                            const specCourses = group.filter((c) =>
                              c.specializations.includes(spec.id),
                            );
                            if (specCourses.length === 0) return null;
                            return (
                              <div key={spec.id}>
                                <p className="mb-1 px-1 text-[13px] font-semibold text-muted">
                                  {spec.label}
                                </p>
                                <div className="sheet-card divide-line">
                                  {specCourses.map((course) => (
                                    <CourseRow key={course.id} course={course} />
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="sheet-card divide-line">
                          {group.map((course) => (
                            <CourseRow
                              key={course.id}
                              course={course}
                              showSpecializations={selectedTrack === 'all'}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="sheet-card divide-line">
                {semCourses.map((course) => (
                  <CourseRow key={course.id} course={course} />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
