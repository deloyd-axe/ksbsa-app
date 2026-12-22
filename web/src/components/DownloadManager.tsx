import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Download, X } from 'lucide-react';
import { downloadFile } from '../lib/download';
import { ICON_STROKE } from '../lib/icons';
import type { ResourceItem } from '../lib/types';
import { useToast } from './Toast';

export type DownloadStatus = 'active' | 'done' | 'error';

export interface DownloadEntry {
  id: string;
  title: string;
  status: DownloadStatus;
  /** 0..1 (kept at 1 when done). */
  progress: number;
  message: string;
}

interface DownloadManagerValue {
  entries: DownloadEntry[];
  stateFor: (id: string) => DownloadEntry | undefined;
  start: (item: ResourceItem) => void;
  dismiss: (id: string) => void;
}

const DownloadContext = createContext<DownloadManagerValue>({
  entries: [],
  stateFor: () => undefined,
  start: () => {},
  dismiss: () => {},
});

export function useDownloads(): DownloadManagerValue {
  return useContext(DownloadContext);
}

const TABBED_PATHS = new Set(['/', '/library', '/quizzes', '/profile']);

function DownloadTray() {
  const { entries, dismiss } = useDownloads();
  const { pathname } = useLocation();
  if (entries.length === 0) return null;
  const tabbed = TABBED_PATHS.has(pathname);

  return (
    <div
      className={`download-tray${tabbed ? ' download-tray--tabbed' : ''}`}
      role="status"
      aria-live="polite"
    >
      {entries.slice(0, 3).map((entry) => (
        <div key={entry.id} className={`download-item download-item--${entry.status}`}>
          <span className="download-icon" aria-hidden="true">
            {entry.status === 'active' ? (
              <Download size={20} strokeWidth={ICON_STROKE} />
            ) : entry.status === 'done' ? (
              <CheckCircle2 size={20} strokeWidth={ICON_STROKE} />
            ) : (
              <AlertCircle size={20} strokeWidth={ICON_STROKE} />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="download-title">{entry.title}</p>
            <p className="download-meta">{entry.message}</p>
            {entry.status === 'active' && (
              <div
                className={`download-bar${entry.progress <= 0 ? ' download-bar--indeterminate' : ''}`}
                role="progressbar"
                aria-label={`Downloading ${entry.title}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(entry.progress * 100)}
              >
                <span style={entry.progress > 0 ? { width: `${Math.round(entry.progress * 100)}%` } : undefined} />
              </div>
            )}
          </div>
          {entry.status !== 'active' && (
            <button
              type="button"
              className="download-dismiss"
              onClick={() => dismiss(entry.id)}
              aria-label={`Dismiss ${entry.title}`}
            >
              <X size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export function DownloadProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [entries, setEntries] = useState<DownloadEntry[]>([]);
  const activeRef = useRef<Set<string>>(new Set());
  const timersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const remove = useCallback((id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      const timer = timersRef.current.get(id);
      if (timer) window.clearTimeout(timer);
      timersRef.current.delete(id);
      remove(id);
    },
    [remove],
  );

  const scheduleRemoval = useCallback(
    (id: string, delay: number) => {
      const existing = timersRef.current.get(id);
      if (existing) window.clearTimeout(existing);
      timersRef.current.set(id, window.setTimeout(() => dismiss(id), delay));
    },
    [dismiss],
  );

  const start = useCallback(
    (item: ResourceItem) => {
      // Guard against double taps / repeated taps while a file is already on its way.
      if (activeRef.current.has(item.id)) return;
      activeRef.current.add(item.id);

      setEntries((prev) => [
        ...prev.filter((entry) => entry.id !== item.id),
        { id: item.id, title: item.title, status: 'active', progress: 0, message: 'Starting…' },
      ]);

      void downloadFile(item.downloadUrl, item.downloadFilename, {
        onProgress: (fraction) => {
          setEntries((prev) =>
            prev.map((entry) =>
              entry.id === item.id && entry.status === 'active'
                ? { ...entry, progress: fraction, message: `Downloading · ${Math.round(fraction * 100)}%` }
                : entry,
            ),
          );
        },
      })
        .then((outcome) => {
          activeRef.current.delete(item.id);
          if (outcome.method === 'folder') {
            setEntries((prev) =>
              prev.map((entry) =>
                entry.id === item.id
                  ? { ...entry, status: 'done', progress: 1, message: `Saved to ${outcome.folderName}` }
                  : entry,
              ),
            );
            scheduleRemoval(item.id, 4200);
          } else if (outcome.method === 'browser') {
            remove(item.id);
            toast('Download started');
          } else if (outcome.method === 'cancelled') {
            remove(item.id);
          } else {
            setEntries((prev) =>
              prev.map((entry) =>
                entry.id === item.id ? { ...entry, status: 'error', message: outcome.error } : entry,
              ),
            );
            scheduleRemoval(item.id, 8000);
          }
        })
        .catch(() => {
          activeRef.current.delete(item.id);
          setEntries((prev) =>
            prev.map((entry) =>
              entry.id === item.id
                ? { ...entry, status: 'error', message: 'Download failed. Check your connection.' }
                : entry,
            ),
          );
          scheduleRemoval(item.id, 8000);
        });
    },
    [remove, scheduleRemoval, toast],
  );

  const stateFor = useCallback(
    (id: string) => entries.find((entry) => entry.id === id),
    [entries],
  );

  const value = useMemo<DownloadManagerValue>(
    () => ({ entries, stateFor, start, dismiss }),
    [entries, stateFor, start, dismiss],
  );

  return (
    <DownloadContext.Provider value={value}>
      {children}
      <DownloadTray />
    </DownloadContext.Provider>
  );
}
