import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CircleAlert, FileSearch, Search, Timer } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { fetchResources } from '../lib/api';
import { downloadResourcesAsZip, type BulkProgress } from '../lib/bulkDownload';
import { LEVELS, CONTACT_INFO, SEMESTERS } from '../lib/constants';
import type { AcademicLevel, ResourceItem, SemesterCode } from '../lib/types';
import { EmptyState } from '../components/EmptyState';
import { FileRow } from '../components/FileRow';
import { FileSheet } from '../components/FileSheet';
import { SelectionDock } from '../components/SelectionDock';
import { useStableTitle } from '../components/DeviceStage';
import { useRefreshTick } from '../components/PullToRefresh';
import { useToast } from '../components/Toast';

export function PastQuestionsPage() {
  useStableTitle('Past Questions — KSBSA');
  const toast = useToast();

  const [items, setItems] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [searchParams, setSearchParams] = useSearchParams();
  const rawLevel = searchParams.get('level');
  const rawSemester = searchParams.get('semester');
  const level: 'all' | AcademicLevel = LEVELS.some((l) => l.id === rawLevel)
    ? (rawLevel as AcademicLevel)
    : 'all';
  const semester: 'all' | SemesterCode =
    rawSemester === 'sem-1' || rawSemester === 'sem-2' ? rawSemester : 'all';
  const query = searchParams.get('q') ?? '';

  const updateParams = (patch: {
    level?: 'all' | AcademicLevel;
    semester?: 'all' | SemesterCode;
    q?: string;
  }) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if ('level' in patch) {
          if (!patch.level || patch.level === 'all') next.delete('level');
          else next.set('level', patch.level);
        }
        if ('semester' in patch) {
          if (!patch.semester || patch.semester === 'all') next.delete('semester');
          else next.set('semester', patch.semester);
        }
        if ('q' in patch) {
          if (!patch.q || !patch.q.trim()) next.delete('q');
          else next.set('q', patch.q);
        }
        return next;
      },
      { replace: true },
    );
  };
  const setLevel = (value: 'all' | AcademicLevel) => updateParams({ level: value });
  const setSemester = (value: 'all' | SemesterCode) => updateParams({ semester: value });
  const setQuery = (value: string) => updateParams({ q: value });

  const [activeFile, setActiveFile] = useState<ResourceItem | null>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<BulkProgress | null>(null);
  const refreshTick = useRefreshTick();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchResources()
      .then((data) => {
        if (active) setItems(data.filter((item) => item.section === 'past-question'));
      })
      .catch(() => {
        if (active) setError("Couldn't load past questions. Check your connection and try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey, refreshTick]);

  const semestersPresent = useMemo(
    () => SEMESTERS.filter((s) => items.some((item) => item.semester === s.id)),
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (level !== 'all' && item.level !== level) return false;
      if (semester !== 'all' && item.semester !== semester) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.courseTitle.toLowerCase().includes(q) ||
        item.courseCode.toLowerCase().includes(q) ||
        item.academicYear.toLowerCase().includes(q)
      );
    });
  }, [items, level, semester, query]);

  const selectedItems = useMemo(
    () => filtered.filter((item) => selectedIds.has(item.id)),
    [filtered, selectedIds],
  );
  const selectedBytes = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.sizeBytes, 0),
    [selectedItems],
  );

  const exitSelection = () => {
    setSelectionMode(false);
    setSelectedIds(new Set());
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkZip = async () => {
    if (selectedItems.length === 0) return;
    setBulkBusy(true);
    try {
      const result = await downloadResourcesAsZip(
        selectedItems,
        'ksbsa-selected-past-questions',
        setBulkProgress,
      );
      if (result.failedCount > 0) {
        toast(
          `${result.failedCount} of ${selectedItems.length} files couldn't be fetched`,
          'error',
        );
      } else {
        toast(
          result.savedToFolder
            ? `Saved to ${result.savedToFolder}`
            : selectedItems.length === 1
              ? 'File ready'
              : `${selectedItems.length} files zipped`,
        );
      }
      exitSelection();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Bulk download failed.', 'error');
    } finally {
      window.setTimeout(() => {
        setBulkBusy(false);
        setBulkProgress(null);
      }, 800);
    }
  };

  return (
    <div className="page">
      <div className="px-5" style={{ paddingTop: 'calc(var(--safe-top) + 10px)' }}>
        <div className="flex items-center justify-between gap-3">
          <h1 className="screen-title">Past Questions</h1>
          {filtered.length > 0 && (
            <button
              type="button"
              className="text-btn"
              onClick={() => (selectionMode ? exitSelection() : setSelectionMode(true))}
            >
              {selectionMode ? 'Done' : 'Select'}
            </button>
          )}
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-[24px] bg-tile p-3.5">
          <Timer size={ICON_SIZE} strokeWidth={ICON_STROKE} className="shrink-0 text-ink" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold tracking-[-0.01em] text-ink">Quizzes</p>
            <p className="mt-0.5 text-[13px] text-ink-2">Practice under exam conditions</p>
          </div>
          <Link to="/quizzes" className="btn btn-primary btn-sm shrink-0">
            Open
          </Link>
        </div>

        <div className="scrollbar-none -mx-5 mt-4 flex gap-2 overflow-x-auto px-5">
          {[{ id: 'all' as const, label: 'All levels' }, ...LEVELS].map((option) => (
            <button
              key={option.id}
              type="button"
              className="chip"
              aria-pressed={level === option.id}
              onClick={() => setLevel(option.id as 'all' | AcademicLevel)}
            >
              {option.label}
            </button>
          ))}
        </div>

        {!loading && !error && semestersPresent.length > 1 && (
          <div className="mt-2 flex items-center gap-3">
            {[{ id: 'all' as const, label: 'Both semesters' }, ...semestersPresent].map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={semester === option.id}
                onClick={() => setSemester(option.id as 'all' | SemesterCode)}
                className={`text-[13px] transition-colors ${
                  semester === option.id
                    ? 'font-bold text-blue-ink'
                    : 'font-medium text-muted'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}

        <label className="search-field mt-3.5 flex w-full">
          <span className="sr-only">Search past questions</span>
          <Search size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Course or year"
            enterKeyHint="search"
          />
        </label>
      </div>

      <div className="page-scroll page-enter mt-4">
        <div className={`px-5 ${selectionMode ? 'pb-32' : 'pb-6'}`}>
          {!loading && !error && (
            <p className="meta mb-2">
              {filtered.length} {filtered.length === 1 ? 'paper' : 'papers'}
            </p>
          )}

          {loading ? (
            <div className="sheet-card divide-line" aria-hidden="true">
              {[1, 2].map((n) => (
                <div key={n} className="flex items-center gap-3 px-4 py-3.5">
                  <div className="skeleton h-9 w-9" />
                  <div className="flex-1">
                    <div className="skeleton h-4 w-3/5" />
                    <div className="skeleton mt-2 h-3 w-2/5" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <EmptyState
              icon={CircleAlert}
              title="Past questions didn't load"
              hint={error}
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
          ) : items.length === 0 ? (
            <EmptyState
              icon={FileSearch}
              title="No past questions yet"
              hint="Exam papers appear here as they're uploaded."
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={FileSearch}
              title="Nothing matches"
              hint="Try another level or clear the search."
            />
          ) : (
            <>
              <div className="sheet-card divide-line">
                {filtered.map((item) => (
                  <FileRow
                    key={item.id}
                    item={item}
                    showCourse
                    selectionMode={selectionMode}
                    selected={selectedIds.has(item.id)}
                    onOpen={setActiveFile}
                    onToggleSelect={toggleSelect}
                  />
                ))}
              </div>

              <p className="mt-5 px-2 text-center text-[13px] leading-relaxed text-muted">
                Missing a paper?{' '}
                <a
                  href={CONTACT_INFO.emailHref}
                  className="font-semibold text-blue-ink underline-offset-2 hover:underline"
                >
                  {CONTACT_INFO.email}
                </a>
              </p>
            </>
          )}
        </div>
      </div>

      <SelectionDock
        selectedCount={selectedItems.length}
        selectedBytes={selectedBytes}
        progress={bulkProgress}
        isBusy={bulkBusy}
        onDownload={() => void handleBulkZip()}
        onExit={exitSelection}
      />

      <FileSheet item={activeFile} onClose={() => setActiveFile(null)} />
    </div>
  );
}
