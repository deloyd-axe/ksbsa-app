import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Award, BookOpen, Download, FileSearch, Search, X } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../../lib/icons';
import { EmptyState } from '../../components/EmptyState';
import { Sheet } from '../../components/Sheet';
import { TopBar } from '../../components/TopBar';
import { useRefreshTick } from '../../components/PullToRefresh';
import { useToast } from '../../components/Toast';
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
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}

interface CourseGroup {
  courseSlug: string;
  code: string;
  title: string;
  attempts: SubmissionRecord[];
  bestRef: string | null;
  bestPct: number | null;
}

export function ResultsPage() {
  useStableTitle('Results — Quizzes — KSBSA');

  const { session: authSession, profile } = useAuth();
  const refreshTick = useRefreshTick();
  const showToast = useToast();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SubmissionRecord[] | null>(null);
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [localRecords, setLocalRecords] = useState<SubmissionRecord[]>([]);
  const [reviewRecord, setReviewRecord] = useState<SubmissionRecord | null>(null);
  const [downloadingRef, setDownloadingRef] = useState<string | null>(null);

  useEffect(() => {
    if (!profile && !authSession) return;
    let active = true;
    void fetchMySubmissions({
      indexNumber: profile?.indexNumber ?? '',
      fullName: profile?.fullName ?? authSession?.name ?? '',
      email: authSession?.email,
    }).then((records) => {
      if (active) setLocalRecords(records);
    });
    return () => {
      active = false;
    };
  }, [profile, authSession, refreshTick]);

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
    return { bestPct, avgPct, count: shownRecords.length };
  }, [shownRecords]);

  const groups = useMemo<CourseGroup[]>(() => {
    const byCourse = new Map<string, SubmissionRecord[]>();
    for (const r of shownRecords) {
      const list = byCourse.get(r.courseSlug) ?? [];
      list.push(r);
      byCourse.set(r.courseSlug, list);
    }
    const out: CourseGroup[] = [];
    for (const [courseSlug, records] of byCourse.entries()) {
      const sorted = [...records].sort((a, b) => b.submittedAt - a.submittedAt);
      const course = getCourseBySlug(courseSlug);
      const display = course ? quizDisplay(course) : null;
      const scored = sorted.filter((r) => typeof r.percentage === 'number');
      const best =
        scored.length > 0
          ? scored.reduce((b, cur) =>
              (cur.percentage ?? 0) > (b.percentage ?? 0) ? cur : b,
            )
          : null;
      out.push({
        courseSlug,
        code: display?.code ?? 'Quiz',
        title: display?.title ?? sorted[0].courseTitle,
        attempts: sorted,
        bestRef: best ? best.submissionRef : null,
        bestPct: best ? (best.percentage ?? 0) : null,
      });
    }
    return out.sort((a, b) => b.attempts[0].submittedAt - a.attempts[0].submittedAt);
  }, [shownRecords]);

  const handleDownload = async (record: SubmissionRecord, group: CourseGroup) => {
    if (downloadingRef) return;
    setDownloadingRef(record.submissionRef);
    try {
      const { downloadResultReceiptPdf } = await import('../lib/receiptPdf');
      const hasScore = typeof record.score === 'number' && typeof record.percentage === 'number';
      const outcome = await downloadResultReceiptPdf({
        submissionRef: record.submissionRef,
        courseTitle: record.courseTitle,
        studentName: record.student.fullName,
        indexNumber: record.student.indexNumber,
        attemptNumber: record.attemptNumber ?? 1,
        totalAttempts: group.attempts.length,
        bestPercentage: group.bestPct ?? undefined,
        isBestAttempt: record.submissionRef === group.bestRef,
        answeredCount: record.answeredCount,
        totalQuestions: record.totalQuestions,
        durationUsedLabel: formatDurationSeconds(record.durationUsedSeconds),
        submittedAt: record.submittedAt,
        scoreVisible: hasScore,
        score: record.score ?? 0,
        percentage: record.percentage ?? 0,
      });
      if (outcome === 'saved') showToast('Result slip saved as PDF');
      else if (outcome === 'browser') showToast('Downloading result slip…');
    } catch {
      showToast('Could not generate PDF. Try again.');
    } finally {
      setDownloadingRef(null);
    }
  };

  const reviewCourse = reviewRecord ? getCourseBySlug(reviewRecord.courseSlug) : null;

  return (
    <div className="page">
      <TopBar title="Results" backTo="/quizzes" />

      <div className="page-scroll page-enter">
        <div className="px-5 pb-8">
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
              <div className="rounded-[20px] bg-blue p-3.5 text-white">
                <p className="text-[11px] font-semibold text-white/80">Best</p>
                <p className="mt-1 font-display text-[22px] leading-none font-extrabold tabular-nums">
                  {highlights.bestPct}%
                </p>
              </div>
              <div className="rounded-[20px] bg-tile p-3.5">
                <p className="text-[11px] font-semibold text-muted">Attempts</p>
                <p className="mt-1 font-display text-[22px] leading-none font-extrabold text-ink tabular-nums">
                  {highlights.count}
                </p>
              </div>
              <div className="rounded-[20px] bg-tile p-3.5">
                <p className="text-[11px] font-semibold text-muted">Average</p>
                <p className="mt-1 font-display text-[22px] leading-none font-extrabold text-blue-ink tabular-nums">
                  {highlights.avgPct}%
                </p>
              </div>
            </div>
          )}

          <div className="mt-6">
            <div className="mb-3 flex items-baseline justify-between px-1">
              <h2 className="section-title">
                {searched ? 'Search results' : 'My results'}
              </h2>
              {!searching && groups.length > 0 && (
                <span className="meta">
                  {groups.length} {groups.length === 1 ? 'course' : 'courses'}
                </span>
              )}
            </div>

            {searching ? (
              <div className="space-y-2.5" aria-hidden="true">
                {[0, 1].map((i) => (
                  <div key={i} className="rounded-[20px] bg-tile p-4">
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
              <div className="space-y-4">
                {groups.map((group) => {
                  const chronological = [...group.attempts]
                    .filter((r) => typeof r.percentage === 'number')
                    .sort((a, b) => a.submittedAt - b.submittedAt);

                  return (
                    <section key={group.courseSlug} className="rounded-[22px] bg-tile p-3.5">
                      <div className="px-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-[11.5px] font-extrabold text-blue-ink">
                            {group.code}
                          </span>
                          <span className="text-[11px] font-semibold text-muted tabular-nums">
                            {group.attempts.length}{' '}
                            {group.attempts.length === 1 ? 'attempt' : 'attempts'}
                            {group.bestPct !== null ? ` · Best ${group.bestPct}%` : ''}
                          </span>
                        </div>
                        <h3 className="mt-0.5 font-display text-[15.5px] font-extrabold leading-snug text-ink">
                          {group.title}
                        </h3>
                      </div>

                      {chronological.length >= 2 && (
                        <div className="mt-3 flex items-end gap-1.5 px-1" aria-label="Score progression">
                          {chronological.map((item) => {
                            const pct = item.percentage ?? 0;
                            const isBest = item.submissionRef === group.bestRef;
                            return (
                              <div key={item.submissionRef} className="flex flex-1 flex-col items-center gap-1">
                                <div className="flex h-7 w-full items-end overflow-hidden rounded-[6px] bg-black/[0.06]">
                                  <div
                                    className={`w-full rounded-[6px] ${
                                      isBest ? 'bg-blue' : 'bg-blue/35'
                                    }`}
                                    style={{ height: `${Math.max(14, pct)}%` }}
                                  />
                                </div>
                                <span className="text-[9.5px] font-bold text-muted tabular-nums">
                                  #{item.attemptNumber}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="mt-3 space-y-2">
                        {group.attempts.map((record) => {
                          const hasScore =
                            typeof record.score === 'number' &&
                            typeof record.percentage === 'number';
                          const pct = record.percentage ?? 0;
                          const isBest =
                            hasScore &&
                            group.attempts.length > 1 &&
                            record.submissionRef === group.bestRef;
                          const course = getCourseBySlug(record.courseSlug);
                          const canReview = hasScore && Boolean(course);
                          const bandClass =
                            pct >= 70
                              ? 'bg-[#edf9f0] text-[#1f7a4d]'
                              : pct >= 50
                                ? 'bg-blue-tint text-blue-ink'
                                : 'bg-[#fdf0ef] text-[#b3261e]';

                          return (
                            <div
                              key={record.submissionRef}
                              className="rounded-[16px] bg-surface p-3.5"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-[13px] font-extrabold text-ink tabular-nums">
                                      Attempt {record.attemptNumber}
                                    </span>
                                    {isBest && (
                                      <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-tint px-2 py-0.5 text-[10px] font-bold text-blue-ink">
                                        <Award size={10} strokeWidth={2.4} />
                                        Best
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-0.5 text-[11.5px] font-medium text-muted tabular-nums">
                                    {formatSubmittedAt(record.submittedAt)} ·{' '}
                                    {formatDurationSeconds(record.durationUsedSeconds)}
                                  </p>
                                  <p className="mt-0.5 text-[11px] font-semibold text-blue-ink tabular-nums">
                                    {record.submissionRef}
                                  </p>
                                </div>

                                {hasScore ? (
                                  <span
                                    className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-extrabold tabular-nums ${bandClass}`}
                                  >
                                    {record.score}/{record.totalQuestions} · {pct}%
                                  </span>
                                ) : (
                                  <span className="shrink-0 rounded-full bg-tile px-2.5 py-1 text-[11px] font-bold text-muted">
                                    Held
                                  </span>
                                )}
                              </div>

                              <div className="mt-3 flex items-center gap-2">
                                {canReview && (
                                  <button
                                    type="button"
                                    onClick={() => setReviewRecord(record)}
                                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-tile px-3 text-[12.5px] font-bold text-ink active:scale-[0.98]"
                                  >
                                    <BookOpen size={14} strokeWidth={2.1} aria-hidden="true" />
                                    Review
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={downloadingRef === record.submissionRef}
                                  onClick={() => void handleDownload(record, group)}
                                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-blue-tint px-3 text-[12.5px] font-bold text-blue-ink active:scale-[0.98] disabled:opacity-50"
                                >
                                  <Download size={14} strokeWidth={2.1} aria-hidden="true" />
                                  {downloadingRef === record.submissionRef ? 'Saving…' : 'PDF slip'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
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
