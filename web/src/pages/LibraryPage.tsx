import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CircleAlert, FileSearch, Search, SlidersHorizontal, X } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { fetchResources } from '../lib/api';
import { downloadResourcesAsZip, type BulkProgress } from '../lib/bulkDownload';
import { CATEGORY_FILTERS, LEVELS } from '../lib/constants';
import { levelLabel, semesterLabel } from '../lib/format';
import type { ResourceItem } from '../lib/types';
import { EmptyState } from '../components/EmptyState';
import { FileRow } from '../components/FileRow';
import { FileSheet } from '../components/FileSheet';
import { FilterSheet, DEFAULT_FILTERS, type LibraryFilters } from '../components/FilterSheet';
import { SelectionDock } from '../components/SelectionDock';
import { useStableTitle } from '../components/DeviceStage';
import { useRefreshTick } from '../components/PullToRefresh';
import { useToast } from '../components/Toast';

function matchesFilters(item: ResourceItem, filters: LibraryFilters): boolean {
  if (filters.level !== 'all' && item.level !== filters.level) return false;
  if (filters.semester !== 'all' && item.semester !== filters.semester) return false;
  if (filters.category !== 'all' && item.category !== filters.category) return false;
  if (filters.ext !== 'all' && item.extension !== filters.ext) return false;
  const q = filters.query.trim().toLowerCase();
  if (!q) return true;
  return (
    item.title.toLowerCase().includes(q) ||
    item.description.toLowerCase().includes(q) ||
    item.courseTitle.toLowerCase().includes(q) ||
    item.courseCode.toLowerCase().includes(q) ||
    item.originalFilename.toLowerCase().includes(q)
  );
}

export function LibraryPage() {
  useStableTitle('Library — KSBSA');
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo<LibraryFilters>(() => {
    const l = searchParams.get('level');
    const s = searchParams.get('semester');
    const c = searchParams.get('category');
    const e = searchParams.get('ext');
    return {
      level: LEVELS.some((item) => item.id === l) ? (l as LibraryFilters['level']) : 'all',
      semester: s === 'sem-1' || s === 'sem-2' ? s : 'all',
      category: CATEGORY_FILTERS.some((item) => item.id === c)
        ? (c as LibraryFilters['category'])
        : 'all',
      ext:
        e === 'pdf' ||
        e === 'docx' ||
        e === 'doc' ||
        e === 'pptx' ||
        e === 'ppt' ||
        e === 'xlsx' ||
        e === 'xls'
          ? (e as LibraryFilters['ext'])
          : 'all',
      query: searchParams.get('q') ?? '',
    };
  }, [searchParams]);

  const setFilters = (
    next: LibraryFilters | ((prev: LibraryFilters) => LibraryFilters),
  ) => {
    const resolved = typeof next === 'function' ? next(filters) : next;
    const params = new URLSearchParams();
    if (resolved.level !== 'all') params.set('level', resolved.level);
    if (resolved.semester !== 'all') params.set('semester', resolved.semester);
    if (resolved.category !== 'all') params.set('category', resolved.category);
    if (resolved.ext !== 'all') params.set('ext', resolved.ext);
    if (resolved.query.trim()) params.set('q', resolved.query);
    setSearchParams(params, { replace: true });
  };

  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filterOpen, setFilterOpen] = useState(false);
  const [activeFile, setActiveFile] = useState<ResourceItem | null>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<BulkProgress | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const refreshTick = useRefreshTick();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchResources()
      .then((data) => {
        if (active) setResources(data);
      })
      .catch(() => {
        if (active) setError("Couldn't load the library. Check your connection and try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey, refreshTick]);

  const filtered = useMemo(
    () => resources.filter((item) => matchesFilters(item, filters)),
    [resources, filters],
  );

  const countFor = (candidate: LibraryFilters) =>
    resources.filter((item) => matchesFilters(item, candidate)).length;

  const activeFilterCount = [
    filters.level !== 'all',
    filters.semester !== 'all',
    filters.category !== 'all',
    filters.ext !== 'all',
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0 || filters.query.trim() !== '';

  const activeChips: { key: 'level' | 'semester' | 'category' | 'ext'; label: string }[] = [];
  if (filters.level !== 'all') {
    activeChips.push({ key: 'level', label: levelLabel(filters.level) });
  }
  if (filters.semester !== 'all') {
    activeChips.push({ key: 'semester', label: semesterLabel(filters.semester) });
  }
  if (filters.category !== 'all') {
    const match = CATEGORY_FILTERS.find((c) => c.id === filters.category);
    activeChips.push({ key: 'category', label: match?.label ?? filters.category });
  }
  if (filters.ext !== 'all') {
    activeChips.push({ key: 'ext', label: filters.ext.toUpperCase() });
  }

  const clearFilters = () => {
    setFilters({ ...DEFAULT_FILTERS, query: filters.query });
  };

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
        'ksbsa-selected-resources',
        setBulkProgress,
      );
      const done = selectedItems.length - result.failedCount;
      if (result.failedCount > 0) {
        toast(
          `${result.failedCount} of ${selectedItems.length} files couldn't be fetched`,
          'error',
        );
      } else {
        toast(
          result.savedToFolder
            ? `Saved to ${result.savedToFolder}`
            : done === 1
              ? 'File ready'
              : `${done} files zipped`,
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
          <h1 className="screen-title">Library</h1>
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

        <div className="mt-4 flex items-center gap-2.5">
          <label className="search-field flex-1">
            <span className="sr-only">Search files</span>
            <Search size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
            <input
              type="search"
              value={filters.query}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, query: event.target.value }))
              }
              placeholder="Title or course code"
              enterKeyHint="search"
            />
          </label>

          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            aria-label={`Filters${activeFilterCount > 0 ? `, ${activeFilterCount} active` : ''}`}
            className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-field text-ink transition-[background-color,transform] active:scale-95 active:bg-tile"
          >
            <SlidersHorizontal size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue px-1 text-[12px] font-bold text-white tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {activeChips.length > 0 && (
          <div className="scrollbar-none -mx-5 mt-3 flex items-center gap-2 overflow-x-auto px-5">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                className="chip"
                aria-pressed="true"
                onClick={() =>
                  setFilters((prev) => ({ ...prev, [chip.key]: 'all' }))
                }
              >
                <span>{chip.label}</span>
                <X size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearFilters}
              className="shrink-0 px-2 text-[13px] font-semibold text-muted underline-offset-2 hover:underline"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      <div className="page-scroll page-enter mt-4">
        <div className={`px-5 ${selectionMode ? 'pb-32' : 'pb-6'}`}>
          {!loading && !error && (
            <p className="meta mb-2">
              {filtered.length} {filtered.length === 1 ? 'file' : 'files'}
            </p>
          )}

          {loading ? (
            <div className="sheet-card divide-line" aria-hidden="true">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="flex items-center gap-3 px-4 py-3.5">
                  <div className="skeleton h-9 w-9" />
                  <div className="flex-1">
                    <div className="skeleton h-4 w-4/5" />
                    <div className="skeleton mt-2 h-3 w-2/5" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <EmptyState
              icon={CircleAlert}
              title="Library didn't load"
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
          ) : resources.length === 0 ? (
            <EmptyState
              icon={FileSearch}
              title="No files uploaded yet"
              hint="Check back after the next upload."
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={FileSearch}
              title="No files match these filters"
              hint="Try a different level, or clear the filters to see the whole library."
              action={
                hasActiveFilters ? (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                  >
                    Clear filters
                  </button>
                ) : undefined
              }
            />
          ) : (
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

      <FilterSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        filters={filters}
        onApply={setFilters}
        countFor={countFor}
      />
    </div>
  );
}
