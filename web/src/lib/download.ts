import {
  ensureWritableFolder,
  writeBlobToFolder,
  type DownloadOutcome,
} from './downloadFolder';

/**
 * Saves a file from the Worker stream to the device. When a download folder is
 * configured (and writable), the file is written there; otherwise it uses the
 * browser's normal download flow.
 */
export async function downloadFile(url: string, filename?: string): Promise<DownloadOutcome> {
  const folder = await ensureWritableFolder();
  if (folder) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        const blob = await response.blob();
        const name = filename || decodeURIComponent(new URL(url, window.location.origin).pathname.split('/').pop() || 'file');
        if (await writeBlobToFolder(folder, blob, name)) {
          return { method: 'folder', folderName: folder.name };
        }
      }
    } catch {
      // Network or write failed — fall back to a normal browser download.
    }
  }

  const anchor = document.createElement('a');
  anchor.href = url;
  if (filename) anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  return { method: 'browser' };
}

export function absoluteUrl(url: string): string {
  try {
    return new URL(url, window.location.origin).href;
  } catch {
    return url;
  }
}

/** Copies text with the async clipboard API, falling back to execCommand on older mobile browsers. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Permission denied or insecure context — try the legacy path below.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}
