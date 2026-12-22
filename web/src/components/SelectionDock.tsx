import { Loader2, X } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import type { BulkProgress } from '../lib/bulkDownload';
import { formatBytes } from '../lib/format';

interface SelectionDockProps {
  selectedCount: number;
  selectedBytes: number;
  progress: BulkProgress | null;
  isBusy: boolean;
  onDownload: () => void;
  onExit: () => void;
}

export function SelectionDock({
  selectedCount,
  selectedBytes,
  progress,
  isBusy,
  onDownload,
  onExit,
}: SelectionDockProps) {
  if (selectedCount === 0 && !isBusy) return null;

  const pct =
    progress && progress.totalBytes > 0
      ? Math.min(100, Math.round((progress.loadedBytes / progress.totalBytes) * 100))
      : 0;

  return (
    <div
      className="pointer-events-none fixed inset-x-3 z-40"
      style={{ bottom: 'calc(var(--safe-bottom) + 72px)' }}
    >
      <div className="page-enter pointer-events-auto flex items-center gap-3 rounded-[24px] bg-ink px-4 py-3 text-paper shadow-[0_14px_36px_-12px_rgba(10,14,22,0.55)]">
        {isBusy && progress ? (
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[13px] font-semibold">
              <Loader2 size={ICON_SIZE} strokeWidth={ICON_STROKE} className="animate-spin" aria-hidden="true" />
              <span className="truncate">
                {progress.phase === 'packing'
                  ? 'Building ZIP…'
                  : `${progress.currentIndex}/${progress.totalFiles} · ${progress.currentTitle}`}
              </span>
            </div>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-paper/20">
              <div
                className="h-full rounded-full bg-paper transition-[width] duration-200"
                style={{ width: `${Math.max(8, pct)}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-bold tabular-nums">
                {selectedCount} selected
              </p>
              <p className="mt-0.5 text-[13px] text-paper/65 tabular-nums">
                {formatBytes(selectedBytes)}
              </p>
            </div>
            <button
              type="button"
              onClick={onDownload}
              className="btn h-10 shrink-0 rounded-full bg-paper px-4 text-[13px] font-bold text-ink active:scale-[0.97]"
            >
              Download ZIP
            </button>
            <button
              type="button"
              onClick={onExit}
              aria-label="Clear selection"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-paper/70 transition-colors hover:text-paper"
            >
              <X size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
