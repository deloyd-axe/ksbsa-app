import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ChevronRight, FileSearch, Search, X } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../../lib/icons';
import { EmptyState } from '../../components/EmptyState';
import { Sheet } from '../../components/Sheet';
import { TopBar } from '../../components/TopBar';
import { useStableTitle } from '../../components/DeviceStage';
import { AnswerReview } from '../components/AnswerReview';
import { getCourseBySlug } from '../data/courses';
import { useAuth } from '../../lib/authContext';
import {
  fetchMySubmissions,
  formatDurationSeconds,
  lookupSubmissions,
} from '../lib/examSession';
import { quizDisplay } from '../lib/quizDisplay';
import type { SubmissionRecord } from '../types/exam';

function formatSubmittedAt(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}

function ResultRow({
  record,
  isBest,
  onReview,
}: {
  record: SubmissionRecord;
  isBest: boolean;
  onReview: (record: SubmissionRecord) => void;
}) {
  const course = getCourseBySlug(record.courseSlug);
  const display = course ? quizDisplay(course) : null;
  const title = display?.title ?? record.courseTitle;
  const code = display?.code ?? 'Quiz';
  const hasScore = typeof record.score === 'number' && typeof record.percentage === 'number';
  const canReview = hasScore && Boolean(course);

  const content = (
    <>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="course-code">{code}</span>
          <span className="course-title">{title}</span>
        </p>
        <p className="course-meta">
          Attempt {record.attemptNumber}
          {isBest ? ' · Best' : ''} · {formatSubmittedAt(record.submittedAt)} ·{' '}
          {formatDurationSeconds(record.durationUsedSeconds)}
        </p>
        <p className="mt-1 text-[12.5px] font-semibold text-blue-ink tabular-nums">
          {record.submissionRef}
        </p>
      </div>
      <span className="course-side">
        {hasScore ? (
          <span className="text-right leading-tight">
            <span className="block font-display text-[15px] font-extrabold tracking-[-0.01em] text-ink tabular-nums">
              {record.score}/{record.totalQuestions}
            </span>
            <span className="block text-[13px] font-bold text-blue-ink tabular-nums">
              {record.percentage}%
            </span>
          </span>
        ) : (
          <span className="course-count">Score held</span>
        )}
        {canReview && <ChevronRight size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />}
      </span>
    </>
  );

  if (canReview) {
    return (
      <button
        type="button"
        className="course-row w-full text-left"
        onClick={() => onReview(record)}
        aria-label={`Review ${title}`}
      >
        {content}
      </button>
    );
  }

  return <div className="course-row">{content}</div>;
}

export function ResultsPage() {
  useStableTitle('Results — Quizzes — KSBSA');

  const { profile } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SubmissionRecord[] | null>(null);
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [localRecords, setLocalRecords] = useState<SubmissionRecord[]>([]);
  const [reviewRecord, setReviewRecord] = useState<SubmissionRecord | null>(null);

  useEffect(() => {
    if (!profile) return;
    let active = true;
    void fetchMySubmissions({ indexNumber: profile.indexNumber, fullName: profile.fullName }).then(
      (records) => {
        if (active) setLocalRecords(records);
      },
    );
    return () => {
      active = false;
    };
  }, [profile]);

  const handleSearch = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(null);
      setSearched(false);
      return;
    }
    setSearching(true);
    try {
      const found = await lookupSubmissions(trimmed);
      setResults(found);
      setSearched(true);
    } finally {
      setSearching(false);
    }
  };

  const clearSearch = () => {
    setQuery('');
    setResults(null);
    setSearched(false);
  };

  const reviewCourse = reviewRecord ? getCourseBySlug(reviewRecord.courseSlug) : null;

  const shownRecords = useMemo(() => {
    if (searched) return results ?? [];
    return localRecords;
  }, [searched, results, localRecords]);

  const highlights = useMemo(() => {
    const scored = shownRecords.filter((r) => typeof r.percentage === 'number');
    if (scored.length === 0) return null;
    const bestPct = Math.max(...scored.map((r) => r.percentage ?? 0));
    const avgPct = Math.round(
      scored.reduce((s, r) => s + (r.percentage ?? 0), 0) / scored.length,
    );
    const bestRefs = new Set<string>();
    const bestByCourse = new Map<string, SubmissionRecord>();
    for (const r of scored) {
      const prev = bestByCourse.get(r.courseSlug);
      if (!prev || (r.percentage ?? 0) > (prev.percentage ?? 0)) {
        bestByCourse.set(r.courseSlug, r);
      }
    }
    for (const r of bestByCourse.values()) bestRefs.add(r.submissionRef);
    return { bestPct, avgPct, count: shownRecords.length, bestRefs };
  }, [shownRecords]);

  return (
    <div className="page">
      <TopBar title="Results" backTo="/quizzes" />

      <div className="page-scroll page-enter">
        <div className="px-5 pb-6">
          <form onSubmit={handleSearch} className="flex items-center gap-2.5">
            <label className="search-field min-w-0 flex-1">
              <Search size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  if (searched) {
                    setSearched(false);
                    setResults(null);
                  }
                }}
                placeholder="Name, reference or ID"
                aria-label="Search results"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
              />
              {query && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear search"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted active:bg-tile"
                >
                  <X size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
                </button>
              )}
            </label>
            <button type="submit" disabled={searching} className="btn btn-primary h-12 shrink-0 px-5">
              {searching ? 'Checking…' : 'Check'}
            </button>
          </form>

          {!searching && highlights && (
            <div className="mt-5 grid grid-cols-3 gap-2.5" aria-label="Quiz highlights">
              <div className="rounded-[18px] bg-blue p-3.5 text-white">
                <p className="text-[11px] font-medium text-white/80">Best</p>
                <p className="mt-1 font-display text-[22px] leading-none font-extrabold tabular-nums">
                  {highlights.bestPct}%
                </p>
              </div>
              <div className="rounded-[18px] bg-tile p-3.5">
                <p className="text-[11px] font-medium text-muted">Attempts</p>
                <p className="mt-1 font-display text-[22px] leading-none font-extrabold text-ink tabular-nums">
                  {highlights.count}
                </p>
              </div>
              <div className="rounded-[18px] bg-tile p-3.5">
                <p className="text-[11px] font-medium text-muted">Average</p>
                <p className="mt-1 font-display text-[22px] leading-none font-extrabold text-blue-ink tabular-nums">
                  {highlights.avgPct}%
                </p>
              </div>
            </div>
          )}

          <div className="mt-6">
            <div className="mb-2.5 flex items-baseline justify-between px-1">
              <h2 className="section-title">
                {searched ? 'Search results' : 'My results'}
              </h2>
              {!searching && shownRecords.length > 0 && (
                <span className="meta">
                  {shownRecords.length} {shownRecords.length === 1 ? 'attempt' : 'attempts'}
                </span>
              )}
            </div>

            {searching ? (
              <div className="space-y-2.5" aria-hidden="true">
                {[0, 1].map((i) => (
                  <div key={i} className="card p-4">
                    <div className="skeleton h-5 w-24" />
                    <div className="skeleton mt-3 h-4 w-3/4" />
                    <div className="skeleton mt-2 h-3 w-1/2" />
                  </div>
                ))}
              </div>
            ) : shownRecords.length === 0 ? (
              <EmptyState
                icon={FileSearch}
                title={searched ? 'No matching attempts' : 'No attempts yet'}
                hint={
                  searched
                    ? 'Try your receipt ID or check the spelling.'
                    : 'Finish a quiz and your score shows up here.'
                }
              />
            ) : (
              <div className="sheet-card divide-line">
                {shownRecords.map((record) => (
                  <ResultRow
                    key={record.submissionRef}
                    record={record}
                    isBest={
                      shownRecords.length > 1 &&
                      Boolean(highlights?.bestRefs.has(record.submissionRef))
                    }
                    onReview={setReviewRecord}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Sheet
        open={Boolean(reviewRecord)}
        onClose={() => setReviewRecord(null)}
        title="Answer review"
      >
        {reviewRecord && reviewCourse ? (
          <AnswerReview questions={reviewCourse.questions} answers={reviewRecord.answers} />
        ) : (
          <p className="py-6 text-center text-sm text-muted">
            This quiz is no longer available for review.
          </p>
        )}
      </Sheet>
    </div>
  );
}
