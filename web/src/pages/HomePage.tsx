import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, ScrollText, Timer } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { asset } from '../lib/asset';
import { fetchCourses } from '../lib/api';
import { LEVELS } from '../lib/constants';
import type { AcademicLevel, Course } from '../lib/types';
import { CampaignCard } from '../components/CampaignCard';
import { CourseDirectory } from '../components/CourseDirectory';
import { useStableTitle } from '../components/DeviceStage';
import { useRefreshTick } from '../components/PullToRefresh';

export function HomePage() {
  useStableTitle('KSBSA Resource Portal');

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const rawLevel = searchParams.get('level');
  const level: AcademicLevel = LEVELS.some((l) => l.id === rawLevel)
    ? (rawLevel as AcademicLevel)
    : 'level-100';
  const selectLevel = useCallback(
    (next: AcademicLevel) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev);
          if (next === 'level-100') params.delete('level');
          else params.set('level', next);
          if (next !== 'level-300') params.delete('track');
          return params;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );
  const [searchQuery, setSearchQuery] = useState('');
  const refreshTick = useRefreshTick();

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const load = useCallback(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchCourses()
      .then((data) => {
        if (active) setCourses(data);
      })
      .catch(() => {
        if (active) setError("Couldn't load courses.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => load(), [load, refreshTick]);

  const levelCourses = useMemo(
    () => courses.filter((course) => course.level === level),
    [courses, level],
  );

  const { materialTotal, pastQuestionTotal } = useMemo(
    () =>
      courses.reduce(
        (totals, course) => ({
          materialTotal: totals.materialTotal + course.materialCount,
          pastQuestionTotal: totals.pastQuestionTotal + course.pastQuestionCount,
        }),
        { materialTotal: 0, pastQuestionTotal: 0 },
      ),
    [courses],
  );

  return (
    <div className="page">
      <header className="home-bar">
        <img
          src={asset('/images/ksb-logo-horizontal.png')}
          alt="KNUST School of Business"
          className="home-bar-logo"
        />
        <div className="home-bar-actions">
          <Link to="/search" className="icon-btn icon-btn-fill" aria-label="Search">
            <Search size={ICON_SIZE} strokeWidth={ICON_STROKE} />
          </Link>
        </div>
      </header>

      <div className="page-scroll page-enter">
        <div className="px-5 pb-6">
          <CampaignCard onClick={() => navigate('/profile/about')} />

          <form onSubmit={submitSearch} className="search-field mt-3.5" role="search">
            <Search size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search courses, files, past questions"
              aria-label="Search courses, files, past questions"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
            {searchQuery.trim() && (
              <button
                type="submit"
                aria-label="Search"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue text-white active:scale-95"
              >
                <ArrowRight size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </button>
            )}
          </form>

          <div className="mt-3.5 grid grid-cols-2 gap-3">
            <Link to="/past-questions" className="card flex flex-col gap-2.5 p-4 active:scale-[0.985]">
              <ScrollText size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-ink" aria-hidden="true" />
              <span>
                <span className="block text-[14px] font-bold tracking-[-0.01em] text-ink min-[360px]:text-[15px]">
                  Past questions
                </span>
                <span className="mt-0.5 block text-[13px] text-muted">
                  {pastQuestionTotal > 0
                    ? `${pastQuestionTotal} ${pastQuestionTotal === 1 ? 'paper' : 'papers'}`
                    : 'Exam papers'}
                </span>
              </span>
            </Link>

            <Link to="/quizzes" className="card flex flex-col gap-2.5 p-4 active:scale-[0.985]">
              <Timer size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-ink" aria-hidden="true" />
              <span>
                <span className="block text-[14px] font-bold tracking-[-0.01em] text-ink min-[360px]:text-[15px]">
                  Quizzes
                </span>
                <span className="mt-0.5 block text-[13px] text-muted">Level 100 &amp; 200</span>
              </span>
            </Link>
          </div>

          <div className="mt-7">
            <div className="mb-3 flex items-baseline justify-between">
              <h1 className="display-title">Course materials</h1>
              <span className="meta">
                {materialTotal > 0
                  ? `${materialTotal} ${materialTotal === 1 ? 'file' : 'files'}`
                  : ''}
              </span>
            </div>

            <div className="segmented" role="tablist" aria-label="Academic level">
              {LEVELS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={level === item.id}
                  className="segmented-item"
                  onClick={() => selectLevel(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="mt-4">
              <CourseDirectory
                key={level}
                courses={levelCourses}
                level={level}
                loading={loading}
                error={error}
                onRetry={() => {
                  load();
                }}
              />
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
