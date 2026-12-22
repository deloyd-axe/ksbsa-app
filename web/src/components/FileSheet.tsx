import { useRef, useState } from 'react';
import { Copy, Download, Share2 } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { absoluteUrl, copyText } from '../lib/download';
import { categoryLabel, formatBytes, formatDate } from '../lib/format';
import type { ResourceItem } from '../lib/types';
import { FileTypeIcon } from './FileTypeIcon';
import { useDownloads } from './DownloadManager';
import { Sheet } from './Sheet';
import { useToast } from './Toast';

interface FileSheetProps {
  item: ResourceItem | null;
  onClose: () => void;
}

export function FileSheet({ item, onClose }: FileSheetProps) {
  const toast = useToast();
  const downloads = useDownloads();
  const lastItem = useRef<ResourceItem | null>(null);
  if (item) lastItem.current = item;
  const current = item ?? lastItem.current;
  const [sharing, setSharing] = useState(false);
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async (file: ResourceItem) => {
    const url = absoluteUrl(file.downloadUrl);
    const ok = await copyText(url);
    toast(ok ? 'Link copied' : "Couldn't copy the link", ok ? 'success' : 'error');
  };

  const handleShare = async (file: ResourceItem) => {
    if (!canShare || sharing) return;
    setSharing(true);
    try {
      await navigator.share({
        title: file.title,
        text: `${file.title} — ${file.courseTitle}`,
        url: absoluteUrl(file.downloadUrl),
      });
    } catch {
      // The share sheet was dismissed; nothing to report.
    } finally {
      setSharing(false);
    }
  };

  if (!current) return null;

  const download = downloads.stateFor(current.id);
  const downloadLabel =
    download?.status === 'active'
      ? `Downloading ${Math.round(download.progress * 100)}%`
      : download?.status === 'done'
        ? 'Saved'
        : download?.status === 'error'
          ? 'Try again'
          : 'Download';

  const facts: { label: string; value: string }[] = [
    { label: 'Category', value: categoryLabel(current.category) },
    { label: 'File type', value: current.extension.toUpperCase() },
    { label: 'Size', value: formatBytes(current.sizeBytes) },
    { label: 'Uploaded', value: formatDate(current.createdAt) },
  ];
  if (current.academicYear) facts.splice(1, 0, { label: 'Academic year', value: current.academicYear });
  if (current.downloadCount > 0) {
    facts.push({
      label: 'Downloads',
      value: current.downloadCount.toLocaleString(),
    });
  }

  return (
    <Sheet
      open={item !== null}
      onClose={onClose}
      title="File details"
      footer={
        <>
          <button
            type="button"
            className="btn btn-primary flex-1"
            onClick={() => downloads.start(current)}
            aria-busy={download?.status === 'active'}
          >
            <Download size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
            <span>{downloadLabel}</span>
          </button>
          {canShare && (
            <button
              type="button"
              className="btn btn-secondary btn-circle"
              onClick={() => void handleShare(current)}
              aria-label="Share file"
              disabled={sharing}
            >
              <Share2 size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-circle"
            onClick={() => void handleCopy(current)}
            aria-label="Copy link"
          >
            <Copy size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <FileTypeIcon extension={current.extension} size={48} />
        <div className="min-w-0 flex-1">
          <p className="text-[17px] leading-snug font-bold tracking-[-0.01em] text-ink">
            {current.title}
          </p>
          <p className="mt-1 text-[13px] font-medium text-muted">
            {current.courseCode ? `${current.courseCode} · ` : ''}
            {current.courseTitle}
          </p>
        </div>
      </div>

      {current.description && (
        <p className="mt-4 text-[14px] leading-relaxed text-ink-2">{current.description}</p>
      )}

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 rounded-[20px] bg-tile p-4">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-[13px] font-medium text-muted">{fact.label}</dt>
            <dd className="mt-0.5 text-[14px] font-semibold text-ink tabular-nums">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </Sheet>
  );
}
