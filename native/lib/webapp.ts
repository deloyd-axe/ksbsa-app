/** Live web app (the design source of truth) shown inside the native WebView shell. */
export const WEB_APP_URL = (
  process.env.EXPO_PUBLIC_WEB_APP_URL ?? 'https://deloyd-axe.github.io/ksbsa-app'
).replace(/\/$/, '');

export const SESSION_KEY = 'ksbsa-mobile:session';

export interface StoredSession {
  sub: string;
  email: string;
  name: string;
  picture?: string;
  emailVerified?: boolean;
  signedInAt?: number;
}

/** Reads the session the web sign-in page hands back on the `ksbsa://auth` deep link. */
export function parseSessionFromUrl(url: string): StoredSession | null {
  const match = /[?&]session=([^&#]+)/.exec(url);
  if (!match) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(match[1])) as Partial<StoredSession>;
    if (parsed && typeof parsed.sub === 'string' && typeof parsed.email === 'string' && typeof parsed.name === 'string') {
      return parsed as StoredSession;
    }
  } catch {
    // malformed deep link — ignore
  }
  return null;
}
