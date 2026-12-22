import { useState } from 'react';
import {
  canChooseFolder,
  clearDownloadFolder,
  detectPlatform,
  getSavedFolderName,
  hasNativeBridge,
  pickDownloadFolder,
} from '../lib/downloadFolder';
import { useTheme, type ThemeMode } from '../lib/theme';

const APPEARANCE_OPTIONS: { id: ThemeMode; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark A' },
  { id: 'dark-b', label: 'Dark B' },
];

function platformNote(): string {
  const platform = detectPlatform();
  if (platform === 'android') {
    return 'Chrome on Android saves downloads to your Downloads folder.';
  }
  if (platform === 'ios') {
    return 'Safari on iPhone and iPad saves downloads to Files → Downloads.';
  }
  return 'This browser saves downloads to its Downloads folder. Use Chrome or Edge to pick a folder.';
}

/**
 * Appearance + Download folder grouped vertically inside one grey panel.
 * Lives directly on the Profile page — there is no separate Settings screen.
 */
export function ProfileSettings() {
  const { mode, setMode } = useTheme();

  const [folderName, setFolderName] = useState<string | null>(() => getSavedFolderName());
  const [picking, setPicking] = useState(false);
  const [note, setNote] = useState('');

  const pickerAvailable = canChooseFolder();
  const nativeShell = hasNativeBridge();

  const handleChoose = async () => {
    setNote('');
    setPicking(true);
    try {
      const picked = await pickDownloadFolder();
      if (picked) setFolderName(picked.name);
    } catch {
      setNote("Couldn't open the folder picker.");
    } finally {
      setPicking(false);
    }
  };

  const handleReset = async () => {
    await clearDownloadFolder();
    setFolderName(null);
    setNote('');
  };

  const folderHint = folderName
    ? 'Files and ZIP archives are saved to this folder.'
    : nativeShell
      ? 'Choose a folder to keep your files and ZIP archives together.'
      : pickerAvailable
        ? 'Files and ZIP archives go to your browser downloads unless you choose a folder.'
        : platformNote();

  return (
    <section>
      <h2 className="section-title mb-2 px-1">Settings</h2>

      <div className="sheet-card divide-line">
        <div className="py-4" style={{ paddingInline: 'var(--row-x)' }}>
          <p className="text-[15px] font-semibold tracking-[-0.005em] text-ink">Appearance</p>
          <div className="segmented mt-3" role="tablist" aria-label="Appearance">
            {APPEARANCE_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={mode === option.id}
                className="segmented-item"
                onClick={() => setMode(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="course-row">
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold tracking-[-0.005em] text-ink">Download folder</p>
            <p className="mt-0.5 text-[13px] text-muted">
              {folderName ?? (nativeShell ? 'Device downloads' : pickerAvailable ? 'Browser default' : 'Device downloads')}
            </p>
          </div>
          {pickerAvailable && (
            <button
              type="button"
              className="btn btn-secondary btn-sm shrink-0"
              disabled={picking}
              onClick={() => void handleChoose()}
            >
              {picking ? 'Opening…' : folderName ? 'Change' : 'Choose'}
            </button>
          )}
        </div>
      </div>

      {folderName && !nativeShell && (
        <button
          type="button"
          onClick={() => void handleReset()}
          className="mt-2.5 px-1 text-[13px] font-semibold text-ink underline underline-offset-2"
        >
          Use browser default
        </button>
      )}

      <p className="mt-2.5 px-1 text-[13px] leading-relaxed text-muted">{folderHint}</p>
      {note && <p className="mt-2 px-1 text-[13px] font-medium text-[var(--danger)]">{note}</p>}
    </section>
  );
}
