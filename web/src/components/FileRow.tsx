import { AlertCircle, Check, Download } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { categoryLabel, formatBytes } from '../lib/format';
import type { ResourceItem } from '../lib/types';
import { useDownloads } from './DownloadManager';
import { FileTypeIcon } from './FileTypeIcon';

interface FileRowProps {
  item: ResourceItem;
  showCourse?: boolean;
  selectionMode?: boolean;
  selected?: boolean;
  onOpen: (item: ResourceItem) => void;
  onToggleSelect?: (id: string) => void;
}

/** Ring that fills with the real download fraction (spins while bytes are starting). */
function DownloadRing({ value }: { value: number }) {
  const radius = 8;
  const circumference = 2 * Math.PI * radius;
  const indeterminate = value <= 0;
  return (
    <svg
      width={ICON_SIZE}
      height={ICON_SIZE}
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={`dl-ring${indeterminate ? ' dl-ring--spin' : ''}`}
    >
      <circle cx="10" cy="10" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.2" />
      <circle
        cx="10"
        cy="10"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - (indeterminate ? 0.28 : Math.max(0.04, value)))}
        transform="rotate(-90 10 10)"
      />
    </svg>
  );
}

export function FileRow({
  item,
  showCourse = false,
  selectionMode = false,
  selected = false,
  onOpen,
  onToggleSelect,
}: FileRowProps) {
  const { stateFor, start } = useDownloads();
  const download = stateFor(item.id);

  const metaParts = [
    showCourse && item.courseCode ? item.courseCode : '',
    item.academicYear || '',
    categoryLabel(item.category),
    formatBytes(item.sizeBytes),
  ].filter(Boolean);

  const handleActivate = () => {
    if (selectionMode) onToggleSelect?.(item.id);
    else onOpen(item);
  };

  const downloadLabel =
    download?.status === 'active'
      ? `Downloading ${item.title}`
      : download?.status === 'done'
        ? `Saved ${item.title}`
        : `Download ${item.title}`;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={selectionMode ? selected : undefined}
      onClick={handleActivate}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleActivate();
        }
      }}
      className="file-row cursor-pointer"
      data-selected={selected ? 'true' : undefined}
    >
      {selectionMode && (
        <span
          aria-hidden="true"
          className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border transition-colors ${
            selected
              ? 'border-blue bg-blue text-white'
              : 'border-line-strong bg-surface text-transparent'
          }`}
        >
          <Check size={14} strokeWidth={3} />
        </span>
      )}

      <FileTypeIcon extension={item.extension} size={36} />

      <div className="min-w-0 flex-1">
        <p className="file-title">{item.title}</p>
        <p className="file-meta">{metaParts.join(' · ')}</p>
      </div>

      {!selectionMode && (
        <button
          type="button"
          className={`file-dl${download?.status === 'done' ? ' file-dl--done' : ''}${download?.status === 'error' ? ' file-dl--error' : ''}`}
          aria-label={downloadLabel}
          aria-busy={download?.status === 'active'}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            start(item);
          }}
        >
          {download?.status === 'active' ? (
            <DownloadRing value={download.progress} />
          ) : download?.status === 'done' ? (
            <Check size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
          ) : download?.status === 'error' ? (
            <AlertCircle size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
          ) : (
            <Download size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}
