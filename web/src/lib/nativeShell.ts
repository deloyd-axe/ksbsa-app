/**
 * Bridge between the web app and the native WebView shell (apps/consumer/native).
 *
 * When the app runs inside the shell, `window.__ksbsaShell` exists and the shell
 * listens to `postMessage` JSON messages. In a plain browser every helper here
 * degrades to a no-op, so the same code serves the website and the APK.
 */

export type ShellScheme = 'light' | 'dark';

/** Fired by the shell when the device scheme changes while the app is open. */
export const NATIVE_SCHEME_EVENT = 'ksbsa-scheme';

interface ShellWindow extends Window {
  __ksbsaShell?: { scheme?: ShellScheme };
  KSBSAStorage?: unknown;
  ReactNativeWebView?: { postMessage?: (data: string) => void };
}

export function hasNativeShell(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as ShellWindow;
  return Boolean(w.KSBSAStorage) || typeof w.ReactNativeWebView?.postMessage === 'function';
}

export function notifyNative(message: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  const bridge = (window as ShellWindow).ReactNativeWebView;
  if (typeof bridge?.postMessage === 'function') bridge.postMessage(JSON.stringify(message));
}

/** System colour scheme as reported by the shell (null in a browser). */
export function nativeSystemScheme(): ShellScheme | null {
  if (typeof window === 'undefined') return null;
  const scheme = (window as ShellWindow).__ksbsaShell?.scheme;
  return scheme === 'dark' || scheme === 'light' ? scheme : null;
}
