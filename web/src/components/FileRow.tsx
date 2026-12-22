import { Check, Download } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { categoryLabel, formatBytes } from '../lib/format';
import type { ResourceItem } from '../lib/types';
import { FileTypeIcon } from './FileTypeIcon';

interface FileRowProps {
  item: ResourceItem;
  showCourse?: boolean;
  selectionMode?: boolean;
  selected?: boolean;
  onOpen: (item: ResourceItem) => void;
  onDownload: (item: ResourceItem) => void;
  onToggleSelect?: (id: string) => void;
}

export function FileRow({
  item,
  showCourse = false,
  selectionMode = false,
  selected = false,
  onOpen,
  onDownload,
  onToggleSelect,
}: FileRowProps) {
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
          className="file-dl"
          aria-label={`Download ${item.title}`}
          onClick={(event) => {
            event.stopPropagation();
            onDownload(item);
          }}
        >
          <Download size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
