import {
  ensureWritableFolder,
  getNativeBridge,
  pickDownloadFolder,
  writeBlobToFolder,
  type DownloadOutcome,
} from './downloadFolder';

export type { DownloadOutcome };

export interface DownloadOptions {
  /** 0..1 while the bytes arrive. */
  onProgress?: (fraction: number) => void;
}

/** One in-flight download per URL: repeated taps join the same promise. */
const inflight = new Map<string, Promise<DownloadOutcome>>();

function filenameFromUrl(url: string): string {
  try {
    const path = new URL(url, window.location.origin).pathname;
    return decodeURIComponent(path.split('/').pop() || 'file');
  } catch {
    return 'file';
  }
}

/** Streams the response so the UI can show real progress (Content-Length is CORS-exposed). */
async function fetchBlob(url: string, onProgress?: (fraction: number) => void): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  const total = Number(response.headers.get('Content-Length') || 0);
  if (!response.body || !(total > 0)) {
    const blob = await response.blob();
    onProgress?.(1);
    return blob;
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      received += value.byteLength;
      onProgress?.(Math.min(1, received / total));
    }
  }
  const type = response.headers.get('Content-Type') || 'application/octet-stream';
  return new Blob(chunks as BlobPart[], { type });
}

/**
 * Saves a file from the Worker stream to the device.
 * - Native shell: asks for a folder on the first download (Android SAF), then writes there.
 * - Web with a folder chosen: writes into the folder handle.
 * - Plain browser: delegates to the browser's download manager.
 * A second tap on the same file while one is running returns the same download.
 */
export async function downloadFile(
  url: string,
  filename?: string,
  options: DownloadOptions = {},
): Promise<DownloadOutcome> {
  const existing = inflight.get(url);
  if (existing) return existing;

  const run = (async (): Promise<DownloadOutcome> => {
    const name = filename || filenameFromUrl(url);
    const native = getNativeBridge();
    let folder = await ensureWritableFolder();

    if (!folder && native) {
      // First download in the app: let the student pick where files should land.
      try {
        const picked = await pickDownloadFolder();
        if (!picked) return { method: 'cancelled' };
        folder = await ensureWritableFolder();
      } catch {
        return { method: 'failed', error: "Couldn't open the folder picker." };
      }
    }

    if (folder) {
      try {
        options.onProgress?.(0);
        const blob = await fetchBlob(url, options.onProgress);
        if (await writeBlobToFolder(folder, blob, name)) {
          options.onProgress?.(1);
          return { method: 'folder', folderName: folder.name };
        }
        if (native) return { method: 'failed', error: 'Could not save the file to that folder.' };
      } catch {
        if (native) return { method: 'failed', error: 'Download failed. Check your connection.' };
      }
    }

    if (native) return { method: 'failed', error: 'Download failed. Check your connection.' };

    const anchor = document.createElement('a');
    anchor.href = url;
    if (filename) anchor.download = filename;
    anchor.rel = 'noopener';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    return { method: 'browser' };
  })();

  inflight.set(url, run);
  try {
    return await run;
  } finally {
    inflight.delete(url);
  }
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
