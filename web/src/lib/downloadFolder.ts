/**
 * Local download folder support.
 *
 * Web: Chromium's File System Access API (showDirectoryPicker) lets the user
 * pick a folder; the handle is stored in IndexedDB so files and ZIP archives
 * can be written straight into it. Mobile browsers cannot pick a folder, so
 * the UI falls back to the browser's Downloads folder.
 *
 * Native shells (Capacitor/Android/iOS): expose `window.KSBSAStorage` with
 * pickDownloadFolder() / saveFile() and the same UI routes through the bridge.
 * See docs/download-folder.md for the Android SAF and iOS document picker setup.
 */

const DB_NAME = 'ksbsa-mobile';
const DB_VERSION = 1;
const STORE = 'handles';
const HANDLE_KEY = 'download-folder';
const NAME_KEY = 'ksbsa-mobile:download-folder';

type PermissionState = 'granted' | 'denied' | 'prompt';

interface DirectoryHandleWithPermissions extends FileSystemDirectoryHandle {
  queryPermission?(descriptor?: { mode?: 'read' | 'readwrite' }): Promise<PermissionState>;
  requestPermission?(descriptor?: { mode?: 'read' | 'readwrite' }): Promise<PermissionState>;
}

interface DirectoryPickerWindow extends Window {
  showDirectoryPicker?: (options?: {
    id?: string;
    mode?: 'read' | 'readwrite';
  }) => Promise<FileSystemDirectoryHandle>;
}

export interface NativeStorageBridge {
  pickDownloadFolder(): Promise<{ name: string } | null>;
  saveFile(options: { name: string; mimeType: string; base64: string }): Promise<void>;
  /** Optional: hand a blob to the OS share/save sheet when no folder is set (native shells). */
  shareFile?(options: { name: string; mimeType: string; base64: string }): Promise<void>;
  clearDownloadFolder?(): Promise<void>;
}

export type ReadyFolder =
  | { kind: 'web'; name: string; handle: FileSystemDirectoryHandle }
  | { kind: 'native'; name: string };

export type StoragePlatform = 'android' | 'ios' | 'desktop';

export type DownloadOutcome =
  | { method: 'folder'; folderName: string }
  | { method: 'browser' }
  | { method: 'cancelled' }
  | { method: 'failed'; error: string };

export function getNativeBridge(): NativeStorageBridge | null {
  if (typeof window === 'undefined') return null;
  const bridge = (window as unknown as { KSBSAStorage?: Partial<NativeStorageBridge> }).KSBSAStorage;
  if (!bridge || typeof bridge.pickDownloadFolder !== 'function' || typeof bridge.saveFile !== 'function') {
    return null;
  }
  return bridge as NativeStorageBridge;
}

export function supportsFolderPicker(): boolean {
  if (typeof window === 'undefined') return false;
  return typeof (window as DirectoryPickerWindow).showDirectoryPicker === 'function';
}

export function canChooseFolder(): boolean {
  return Boolean(getNativeBridge()) || supportsFolderPicker();
}

/** True when running inside the native app shell (WebView bridge present). */
export function hasNativeBridge(): boolean {
  return Boolean(getNativeBridge());
}

export function detectPlatform(): StoragePlatform {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) return 'ios';
  return 'desktop';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB unavailable'));
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

async function idbPut(key: string, value: unknown): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(key: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error);
  });
}

function readSavedName(): string | null {
  try {
    return localStorage.getItem(NAME_KEY);
  } catch {
    return null;
  }
}

function writeSavedName(name: string | null): void {
  try {
    if (name) localStorage.setItem(NAME_KEY, name);
    else localStorage.removeItem(NAME_KEY);
  } catch {
    // Storage unavailable — the folder still works for this session.
  }
}

/** Folder name currently configured (null = browser default Downloads). */
export function getSavedFolderName(): string | null {
  return readSavedName();
}

async function handlePermission(handle: DirectoryHandleWithPermissions): Promise<PermissionState> {
  if (typeof handle.queryPermission !== 'function') return 'granted';
  let state = await handle.queryPermission({ mode: 'readwrite' });
  if (state === 'prompt' && typeof handle.requestPermission === 'function') {
    state = await handle.requestPermission({ mode: 'readwrite' });
  }
  return state;
}

/**
 * Opens the platform picker (web directory picker or native bridge) and stores
 * the chosen folder. Returns null when the user cancels.
 */
export async function pickDownloadFolder(): Promise<{ name: string } | null> {
  const native = getNativeBridge();
  if (native) {
    const picked = await native.pickDownloadFolder();
    if (!picked?.name) return null;
    writeSavedName(picked.name);
    return { name: picked.name };
  }

  const picker = (window as DirectoryPickerWindow).showDirectoryPicker;
  if (!picker) return null;

  try {
    const handle = await picker({ id: 'ksbsa-downloads', mode: 'readwrite' });
    await idbPut(HANDLE_KEY, handle);
    writeSavedName(handle.name);
    return { name: handle.name };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return null;
    throw error;
  }
}

export async function clearDownloadFolder(): Promise<void> {
  writeSavedName(null);
  try {
    await idbDelete(HANDLE_KEY);
  } catch {
    // Nothing stored — the name was the only state.
  }
  const native = getNativeBridge();
  if (native?.clearDownloadFolder) {
    try {
      await native.clearDownloadFolder();
    } catch {
      // Local state is already cleared.
    }
  }
}

/**
 * Resolves the configured folder and makes sure write permission is granted.
 * Call this at the start of a click handler, before long work, so the
 * permission prompt stays inside the user gesture.
 */
export async function ensureWritableFolder(): Promise<ReadyFolder | null> {
  const name = readSavedName();
  if (!name) return null;

  const native = getNativeBridge();
  if (native) return { kind: 'native', name };

  if (!supportsFolderPicker()) return null;

  try {
    const handle = (await idbGet<FileSystemDirectoryHandle>(HANDLE_KEY)) as
      | DirectoryHandleWithPermissions
      | null;
    if (!handle) return null;
    const permission = await handlePermission(handle);
    if (permission !== 'granted') return null;
    return { kind: 'web', name, handle };
  } catch {
    return null;
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : '');
    };
    reader.onerror = () => reject(reader.error ?? new Error('Could not read file'));
    reader.readAsDataURL(blob);
  });
}

/** Writes a blob into the ready folder. Returns false so callers can fall back. */
export async function writeBlobToFolder(
  folder: ReadyFolder,
  blob: Blob,
  filename: string,
): Promise<boolean> {
  try {
    if (folder.kind === 'native') {
      const native = getNativeBridge();
      if (!native) return false;
      const base64 = await blobToBase64(blob);
      await native.saveFile({
        name: filename,
        mimeType: blob.type || 'application/octet-stream',
        base64,
      });
      return true;
    }

    const fileHandle = await folder.handle.getFileHandle(filename, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(blob);
    await writable.close();
    return true;
  } catch {
    return false;
  }
}

/**
 * Blob fallback for native shells with no download folder configured: send the
 * bytes to the OS share/save sheet instead of a blob anchor (which WebViews
 * cannot download). Returns false when no bridge or no shareFile is present.
 */
export async function shareBlobNatively(blob: Blob, filename: string): Promise<boolean> {
  const native = getNativeBridge();
  if (!native?.shareFile) return false;
  try {
    const base64 = await blobToBase64(blob);
    await native.shareFile({
      name: filename,
      mimeType: blob.type || 'application/octet-stream',
      base64,
    });
    return true;
  } catch {
    return false;
  }
}
