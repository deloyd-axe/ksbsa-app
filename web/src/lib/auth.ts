/**
 * Google sign-in for the mobile app (Google Identity Services — OAuth token client).
 *
 * The app is a static Vite SPA, so sign-in uses Google's JS client in popup mode:
 * `google.accounts.oauth2.initTokenClient(...).requestAccessToken()` opens Google's
 * account chooser from our own button, returns an access token, and the token is
 * exchanged for the profile at the OpenID userinfo endpoint. No client secret is
 * involved — a secret must never ship inside an app bundle (server-side code
 * exchange belongs to a backend, not this module).
 *
 * Later native shells (Capacitor / Expo) should swap the provider here for a
 * redirect-based flow with their own redirect URI; the rest of the app only
 * depends on `fetchGoogleIdentity`, `readSession`, `writeSession`, `clearSession`.
 */

export const GOOGLE_CLIENT_ID = (
  (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) ?? ''
).trim();

const SESSION_KEY = 'ksbsa-mobile:session';
const GIS_SCRIPT_ID = 'google-identity-services';
const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
const USERINFO_URL = 'https://openidconnect.googleapis.com/v1/userinfo';

export interface GoogleIdentity {
  /** Stable Google account id (the userinfo `sub`). */
  sub: string;
  email: string;
  name: string;
  picture?: string;
  emailVerified: boolean;
}

export interface StoredSession extends GoogleIdentity {
  signedInAt: number;
}

export interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

export interface GoogleTokenClient {
  requestAccessToken(overrides?: { prompt?: '' | 'consent' | 'select_account' }): void;
}

export interface GoogleTokenClientConfig {
  client_id: string;
  scope: string;
  callback: (response: GoogleTokenResponse) => void;
  error_callback?: (error: { type?: string; message?: string }) => void;
  ux_mode?: 'popup' | 'redirect';
  context?: string;
}

export interface GoogleOauth2 {
  initTokenClient(config: GoogleTokenClientConfig): GoogleTokenClient;
}

export interface GoogleAccounts {
  id?: {
    disableAutoSelect(): void;
  };
  oauth2?: GoogleOauth2;
}

declare global {
  interface Window {
    google?: { accounts?: GoogleAccounts };
  }
}

export function isGoogleConfigured(): boolean {
  return GOOGLE_CLIENT_ID.length > 0;
}

export type IdentityResult =
  | { ok: true; identity: GoogleIdentity }
  | { ok: false; error: string };

interface UserInfo {
  sub?: unknown;
  email?: unknown;
  email_verified?: unknown;
  name?: unknown;
  picture?: unknown;
}

/** Reads the Google profile behind an access token and validates it. */
export async function fetchGoogleIdentity(accessToken: string): Promise<IdentityResult> {
  if (!isGoogleConfigured()) {
    return { ok: false, error: 'Google sign-in is not configured.' };
  }
  try {
    const response = await fetch(USERINFO_URL, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) {
      return { ok: false, error: 'Could not read your Google profile. Try again.' };
    }
    const user = (await response.json()) as UserInfo;
    const emailVerified = user.email_verified === true || user.email_verified === 'true';
    const email = typeof user.email === 'string' ? user.email.trim().toLowerCase() : '';
    const sub = typeof user.sub === 'string' ? user.sub : '';
    if (!emailVerified || !email || !sub) {
      return { ok: false, error: 'That Google account has no verified email address.' };
    }
    const name =
      (typeof user.name === 'string' && user.name.trim()) || email.split('@')[0] || 'Student';
    const picture =
      typeof user.picture === 'string' && user.picture ? user.picture : undefined;
    return { ok: true, identity: { sub, email, name, picture, emailVerified: true } };
  } catch {
    return { ok: false, error: 'Could not reach Google. Check your connection.' };
  }
}

function isStoredSession(value: unknown): value is StoredSession {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.sub === 'string' &&
    candidate.sub.length > 0 &&
    typeof candidate.email === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.signedInAt === 'number' &&
    (candidate.picture === undefined || typeof candidate.picture === 'string') &&
    (candidate.emailVerified === undefined || typeof candidate.emailVerified === 'boolean')
  );
}

export function readSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isStoredSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeSession(session: StoredSession): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Storage unavailable — the session lasts for this page load only.
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing to clear.
  }
}

export function disableGoogleAutoSelect(): void {
  try {
    window.google?.accounts?.id?.disableAutoSelect();
  } catch {
    // Script not loaded — nothing to reset.
  }
}

let gisPromise: Promise<GoogleAccounts> | null = null;

/** Loads Google's Identity Services script once and resolves with `google.accounts`. */
export function loadGoogleIdentity(): Promise<GoogleAccounts> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google sign-in is unavailable here.'));
  }
  const ready = window.google?.accounts;
  if (ready) return Promise.resolve(ready);
  if (gisPromise) return gisPromise;

  gisPromise = new Promise<GoogleAccounts>((resolve, reject) => {
    const settle = () => {
      const accounts = window.google?.accounts;
      if (accounts) resolve(accounts);
      else reject(new Error('Google sign-in failed to start. Try again.'));
    };

    const existing = document.getElementById(GIS_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      if (window.google?.accounts) return settle();
      existing.addEventListener('load', settle, { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Google sign-in could not be loaded. Check your connection.')),
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.id = GIS_SCRIPT_ID;
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = settle;
    script.onerror = () => {
      script.remove();
      reject(new Error('Google sign-in could not be loaded. Check your connection.'));
    };
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    // Allow a retry on the next attempt.
    gisPromise = null;
    throw error;
  });

  return gisPromise;
}
