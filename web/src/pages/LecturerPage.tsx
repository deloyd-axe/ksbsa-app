import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowUpRight, CircleAlert } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { fetchLecturerDetail } from '../lib/api';
import type { Course, LecturerProfile } from '../lib/types';
import { CourseRow } from '../components/CourseRow';
import { EmptyState } from '../components/EmptyState';
import { TopBar } from '../components/TopBar';
import { useStableTitle } from '../components/DeviceStage';
import { useRefreshTick } from '../components/PullToRefresh';

export function LecturerPage() {
  const { id } = useParams<{ id: string }>();

  const [lecturer, setLecturer] = useState<LecturerProfile | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const refreshTick = useRefreshTick();

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError('');
    fetchLecturerDetail(id)
      .then((data) => {
        if (active) {
          setLecturer(data.lecturer);
          setCourses(data.courses);
        }
      })
      .catch(() => {
        if (active) setError("Couldn't load this profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, reloadKey, refreshTick]);

  useStableTitle(lecturer ? `${lecturer.name} — KSBSA` : 'Lecturer — KSBSA');

  return (
    <div className="page">
      <TopBar title="Lecturer" backTo="/library" />

      <div className="page-scroll page-enter">
        <div className="px-5 pb-6">
          {loading ? (
            <div className="flex flex-col items-center" aria-hidden="true">
              <div className="skeleton h-24 w-24 rounded-full" />
              <div className="skeleton mt-4 h-6 w-48" />
              <div className="skeleton mt-2 h-4 w-32" />
              <div className="skeleton mt-6 h-20 w-full" />
            </div>
          ) : error || !lecturer ? (
            <EmptyState
              icon={CircleAlert}
              title="Profile didn't load"
              hint={error || 'This lecturer may have been removed.'}
              action={
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setReloadKey((key) => key + 1)}
                >
                  Try again
                </button>
              }
            />
          ) : (
            <>
              <div className="flex flex-col items-center text-center">
                <div className="h-24 w-24 overflow-hidden rounded-full bg-surface-2 ring-1 ring-line">
                  <img
                    src={lecturer.photoUrl}
                    alt={lecturer.name}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <h1 className="mt-3 font-display text-[22px] font-bold tracking-[-0.025em] text-ink">
                  {lecturer.name}
                </h1>
                <p className="mt-0.5 text-[14px] font-semibold text-blue-ink">{lecturer.title}</p>
                {lecturer.department && (
                  <p className="mt-0.5 text-[13px] text-muted">{lecturer.department}</p>
                )}
              </div>

              <div className="mt-5 space-y-4">
                <p className="text-[14px] leading-relaxed text-ink-2">
                  {lecturer.bio || 'Biography not published yet.'}
                </p>

                {lecturer.researchAreas && (
                  <div>
                    <p className="text-[13px] font-bold text-ink">Research areas</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-2">
                      {lecturer.researchAreas}
                    </p>
                  </div>
                )}

                {lecturer.profileUrl && (
                  <a
                    href={lecturer.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-block"
                  >
                    <span>KNUST staff profile</span>
                    <ArrowUpRight size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
                  </a>
                )}
              </div>

              <section aria-labelledby="courses-heading" className="mt-7">
                <div className="mb-2 flex items-baseline justify-between px-1">
                  <h2 id="courses-heading" className="section-title">
                    Courses
                  </h2>
                  <span className="meta">{courses.length}</span>
                </div>

                {courses.length === 0 ? (
                  <p className="py-4 text-sm text-muted">No courses listed yet.</p>
                ) : (
                  <div className="sheet-card divide-line">
                    {courses.map((course) => (
                      <CourseRow key={course.id} course={course} />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
