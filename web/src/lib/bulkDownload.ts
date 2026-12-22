import { zipSync, type Zippable } from 'fflate';
import {
  ensureWritableFolder,
  getNativeBridge,
  pickDownloadFolder,
  shareBlobNatively,
  writeBlobToFolder,
} from './downloadFolder';
import type { ResourceItem } from './types';

export interface BulkProgress {
  currentIndex: number;
  totalFiles: number;
  currentTitle: string;
  loadedBytes: number;
  totalBytes: number;
  phase: 'downloading' | 'packing' | 'done';
}

function makeUniqueFilename(name: string, used: Set<string>): string {
  if (!used.has(name.toLowerCase())) {
    used.add(name.toLowerCase());
    return name;
  }
  const dot = name.lastIndexOf('.');
  const base = dot >= 0 ? name.slice(0, dot) : name;
  const ext = dot >= 0 ? name.slice(dot) : '';
  let counter = 2;
  while (used.has(`${base}-${counter}${ext}`.toLowerCase())) {
    counter += 1;
  }
  const unique = `${base}-${counter}${ext}`;
  used.add(unique.toLowerCase());
  return unique;
}

/**
 * Fetches the given files from /coursematerial/* and bundles them into one
 * .zip in memory using STORE mode (level 0), so already-compressed Office and
 * PDF files are not recompressed on the device.
 */
export async function downloadResourcesAsZip(
  items: ResourceItem[],
  zipName: string,
  onProgress?: (progress: BulkProgress) => void,
): Promise<{ failedCount: number; savedToFolder: string | null }> {
  if (items.length === 0) return { failedCount: 0, savedToFolder: null };

  // Resolve the configured folder before the long fetch loop so any permission
  // prompt happens inside the click's user gesture. Native shell with no folder
  // yet: ask once (SAF); if that is dismissed the ZIP goes to the share sheet.
  let folder = await ensureWritableFolder();
  if (!folder && getNativeBridge()) {
    try {
      const picked = await pickDownloadFolder();
      if (picked) folder = await ensureWritableFolder();
    } catch {
      // Fall through to the share-sheet path below.
    }
  }

  const totalBytes = items.reduce((sum, item) => sum + item.sizeBytes, 0);
  let loadedBytes = 0;
  let failedCount = 0;
  const files: Zippable = {};
  const usedNames = new Set<string>();

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    onProgress?.({
      currentIndex: i + 1,
      totalFiles: items.length,
      currentTitle: item.title,
      loadedBytes,
      totalBytes,
      phase: 'downloading',
    });

    try {
      const res = await fetch(item.downloadUrl);
      if (!res.ok) {
        failedCount += 1;
        continue;
      }
      const buffer = new Uint8Array(await res.arrayBuffer());
      loadedBytes += buffer.byteLength;
      const entryName = makeUniqueFilename(
        item.downloadFilename || `${item.slug}.${item.extension}`,
        usedNames,
      );
      files[entryName] = [buffer, { level: 0 }];
    } catch {
      failedCount += 1;
    }
  }

  if (Object.keys(files).length === 0) {
    throw new Error('Could not download any of the selected files.');
  }

  onProgress?.({
    currentIndex: items.length,
    totalFiles: items.length,
    currentTitle: 'Building ZIP archive…',
    loadedBytes,
    totalBytes: Math.max(totalBytes, loadedBytes),
    phase: 'packing',
  });

  const zipped = zipSync(files, { level: 0 });
  const blob = new Blob(
    [zipped.buffer.slice(zipped.byteOffset, zipped.byteOffset + zipped.byteLength) as ArrayBuffer],
    { type: 'application/zip' },
  );
  const finalZipName = zipName.endsWith('.zip') ? zipName : `${zipName}.zip`;
  let savedToFolder: string | null = null;

  if (folder && (await writeBlobToFolder(folder, blob, finalZipName))) {
    savedToFolder = folder.name;
  } else if (!(await shareBlobNatively(blob, finalZipName))) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = finalZipName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  onProgress?.({
    currentIndex: items.length,
    totalFiles: items.length,
    currentTitle: savedToFolder ? `Saved to ${savedToFolder}` : 'Download ready',
    loadedBytes,
    totalBytes: Math.max(totalBytes, loadedBytes),
    phase: 'done',
  });

  return { failedCount, savedToFolder };
}
