import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CircleAlert, Search, X } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { fetchCourses, fetchResources } from '../lib/api';
import { LEVELS } from '../lib/constants';
import { downloadFile } from '../lib/download';
import type { Course, ResourceItem } from '../lib/types';
import { CourseRow } from '../components/CourseRow';
import { EmptyState } from '../components/EmptyState';
import { FileRow } from '../components/FileRow';
import { FileSheet } from '../components/FileSheet';
import { useStableTitle } from '../components/DeviceStage';
import { useToast } from '../components/Toast';

const RECENT_KEY = 'ksbsa-mobile:recent-searches';

function readRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function SearchPage() {
  useStableTitle('Search — KSBSA');
  const navigate = useNavigate();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [courses, setCourses] = useState<Course[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<string[]>(() => readRecent());
  const [activeFile, setActiveFile] = useState<ResourceItem | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([fetchCourses(), fetchResources()])
      .then(([courseList, resourceList]) => {
        if (!active) return;
        setCourses(courseList);
        setResources(resourceList);
      })
      .catch(() => {
        if (active) setError("Search isn't available right now. Check your connection.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loading && !error) inputRef.current?.focus({ preventScroll: true });
  }, [loading, error]);

  const remember = (value: string) => {
    const term = value.trim();
    if (!term) return;
    const next = [term, ...recent.filter((r) => r.toLowerCase() !== term.toLowerCase())].slice(0, 6);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // Storage unavailable; recent searches simply don't persist.
    }
  };

  const clearRecent = () => {
    setRecent([]);
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch {
      // Nothing to clear.
    }
  };

  const trimmed = query.trim().toLowerCase();

  const courseMatches = useMemo(() => {
    if (!trimmed) return [];
    return courses.filter(
      (course) =>
        course.code.toLowerCase().includes(trimmed) ||
        course.title.toLowerCase().includes(trimmed) ||
        course.lecturer.toLowerCase().includes(trimmed),
    );
  }, [courses, trimmed]);

  const fileMatches = useMemo(() => {
    if (!trimmed) return [];
    return resources.filter(
      (item) =>
        item.title.toLowerCase().includes(trimmed) ||
        item.courseCode.toLowerCase().includes(trimmed) ||
        item.courseTitle.toLowerCase().includes(trimmed) ||
        item.originalFilename.toLowerCase().includes(trimmed),
    );
  }, [resources, trimmed]);

  const handleDownload = async (item: ResourceItem) => {
    const outcome = await downloadFile(item.downloadUrl, item.downloadFilename);
    toast(outcome.method === 'folder' ? `Saved to ${outcome.folderName}` : 'Download started');
  };

  const totalResults = courseMatches.length + fileMatches.length;

  return (
    <div className="page">
      <div
        className="flex items-center gap-2"
        style={{ paddingTop: 'calc(var(--safe-top) + 8px)', paddingLeft: 8, paddingRight: 16 }}
      >
        <button
          type="button"
          className="icon-btn icon-btn-fill"
          onClick={() => {
            const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
            if (idx > 0) navigate(-1);
            else navigate('/', { replace: true });
          }}
          aria-label="Back"
        >
          <ChevronLeft size={ICON_SIZE} strokeWidth={ICON_STROKE} />
        </button>
        <label className="search-field flex-1">
          <span className="sr-only">Search</span>
          <Search size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                remember(query);
                event.currentTarget.blur();
              }
            }}
            placeholder="Courses, files, past questions"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted active:bg-surface-2"
            >
              <X size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
            </button>
          )}
        </label>
      </div>

      <div className="page-scroll page-enter mt-4">
        <div className="px-5 pb-6">
          {error ? (
            <EmptyState icon={CircleAlert} title="Search is offline" hint={error} />
          ) : !trimmed ? (
            <div className="space-y-7">
              <section>
                <h2 className="mb-2 px-1 text-[13px] font-bold text-ink">Browse by level</h2>
                <div className="grid grid-cols-3 gap-2.5">
                  {LEVELS.map((level) => {
                    const count = courses.filter((course) => course.level === level.id).length;
                    return (
                      <Link
                        key={level.id}
                        to={`/library?level=${level.id}`}
                        className="card flex flex-col justify-between gap-4 p-3.5 transition-transform active:scale-[0.97]"
                      >
                        <span className="font-display text-[30px] leading-none font-extrabold tracking-[-0.03em] text-blue-ink">
                          {level.shortLabel}
                        </span>
                        <span className="text-[13px] font-medium text-muted">
                          {loading ? '…' : `${count} ${count === 1 ? 'course' : 'courses'}`}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>

              {recent.length > 0 && (
                <section>
                  <div className="mb-2 flex items-center justify-between px-1">
                    <h2 className="text-[13px] font-bold text-ink">Recent searches</h2>
                    <button
                      type="button"
                      onClick={clearRecent}
                      className="text-[13px] font-semibold text-muted"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recent.map((term) => (
                      <button
                        key={term}
                        type="button"
                        className="chip"
                        onClick={() => {
                          setQuery(term);
                          inputRef.current?.focus();
                        }}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <div className="rounded-[20px] bg-tile px-4 py-3.5">
                <p className="text-[13px] leading-relaxed text-ink-2">
                  Search by course code (ACF 351), course title, or file name. Everything in the
                  Library and Past Questions is searchable.
                </p>
              </div>
            </div>
          ) : loading ? (
            <div className="space-y-3" aria-hidden="true">
              <div className="skeleton h-4 w-24" />
              <div className="skeleton h-16 w-full" />
              <div className="skeleton h-16 w-full" />
              <div className="skeleton h-16 w-full" />
            </div>
          ) : totalResults === 0 ? (
            <EmptyState
              icon={Search}
              title={`No results for “${query.trim()}”`}
              hint="Try a course code like ACF 351, or a title like Corporate Governance."
            />
          ) : (
            <div className="space-y-7">
              <p className="meta">
                {totalResults} {totalResults === 1 ? 'result' : 'results'}
              </p>

              {courseMatches.length > 0 && (
                <section aria-labelledby="courses-results">
                  <div className="mb-2 flex items-baseline justify-between px-1">
                    <h2 id="courses-results" className="text-[13px] font-bold text-ink">
                      Courses
                    </h2>
                    <span className="meta">{courseMatches.length}</span>
                  </div>
                  <div className="sheet-card divide-line">
                    {courseMatches.map((course) => (
                      <div key={course.id} onClickCapture={() => remember(query)}>
                        <CourseRow course={course} />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {fileMatches.length > 0 && (
                <section aria-labelledby="files-results">
                  <div className="mb-2 flex items-baseline justify-between px-1">
                    <h2 id="files-results" className="text-[13px] font-bold text-ink">
                      Files
                    </h2>
                    <span className="meta">{fileMatches.length}</span>
                  </div>
                  <div className="sheet-card divide-line">
                    {fileMatches.map((item) => (
                      <FileRow
                        key={item.id}
                        item={item}
                        showCourse
                        onOpen={(file) => {
                          remember(query);
                          setActiveFile(file);
                        }}
                        onDownload={handleDownload}
                      />
                    ))}
                  </div>
                </section>
              )}

              <div className="flex items-center justify-center gap-1.5 pt-2 text-[13px] font-semibold text-blue-ink">
                <span>Looking for something else?</span>
                <button type="button" onClick={() => navigate('/library')} className="underline-offset-2 hover:underline">
                  Open the Library
                </button>
                <ChevronRight size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </div>
            </div>
          )}
        </div>
      </div>

      <FileSheet item={activeFile} onClose={() => setActiveFile(null)} />
    </div>
  );
}
