import { notifyNative } from './nativeShell';

export type StudentLevel = 'level-100' | 'level-200' | 'level-300';

/**
 * The student account profile. Identity (email, Google photo) comes from the
 * Google session (`lib/auth.ts`); full name, level, reference number and an
 * optional custom photo are saved on this device and attached to the account
 * by its Google `sub`.
 */
export interface UserProfile {
  /** Google account id — links this profile to its session. */
  sub: string;
  fullName: string;
  email: string;
  level: StudentLevel;
  indexNumber: string;
  /** Data URL of the uploaded profile photo (resized to 256px by lib/avatar.ts). */
  photo?: string;
  /** Google account photo URL, used until a custom photo is uploaded. */
  googlePhoto?: string;
}

/** Pre-auth shape of a locally saved profile (old demo / local accounts) — read for migration only. */
export interface LegacyProfile {
  fullName: string;
  email: string;
  level: StudentLevel;
  indexNumber: string;
  photo?: string;
}

const PROFILE_KEY = 'ksbsa-mobile:profile';
const PROFILES_KEY = 'ksbsa-mobile:profiles';
const LEGACY_SIGNED_OUT_KEY = 'ksbsa-mobile:signed-out';

export function isStudentLevel(value: unknown): value is StudentLevel {
  return value === 'level-100' || value === 'level-200' || value === 'level-300';
}

function isProfile(value: unknown): value is UserProfile {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.sub === 'string' &&
    candidate.sub.length > 0 &&
    typeof candidate.fullName === 'string' &&
    typeof candidate.email === 'string' &&
    isStudentLevel(candidate.level) &&
    typeof candidate.indexNumber === 'string' &&
    (candidate.photo === undefined || typeof candidate.photo === 'string') &&
    (candidate.googlePhoto === undefined || typeof candidate.googlePhoto === 'string')
  );
}

function isLegacyProfile(value: unknown): value is LegacyProfile {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.fullName === 'string' &&
    typeof candidate.email === 'string' &&
    isStudentLevel(candidate.level) &&
    typeof candidate.indexNumber === 'string' &&
    (candidate.photo === undefined || typeof candidate.photo === 'string')
  );
}

function parseProfile(raw: string | null): UserProfile | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isProfile(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Every saved account profile on this device, keyed by Google `sub`. */
function readProfilesMap(): Record<string, UserProfile> {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, UserProfile> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (isProfile(value) && value.sub === key) out[key] = value;
    }
    return out;
  } catch {
    return {};
  }
}

/**
 * The saved profile. With a `sub`, returns the profile bound to that Google
 * account (the active one when it matches, else the device archive); without
 * one, returns the active profile.
 */
export function readProfile(sub?: string): UserProfile | null {
  try {
    const active = parseProfile(localStorage.getItem(PROFILE_KEY));
    if (!sub) return active;
    if (active && active.sub === sub) return active;
    return readProfilesMap()[sub] ?? null;
  } catch {
    return null;
  }
}

/**
 * A profile saved by the pre-auth build (no Google `sub`). It is only used once, to
 * carry level / reference number / photo over when the same email first signs in
 * with Google — after that it is replaced by the account-bound profile.
 */
export function readLegacyProfile(): LegacyProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (isProfile(parsed)) return null;
    return isLegacyProfile(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Saves the profile as the active one and in the per-account archive, so a
 * returning Google account finds its profile again after signing out or after
 * another account has used the device in between.
 */
export function saveProfile(profile: UserProfile): void {
  try {
    const profiles = readProfilesMap();
    profiles[profile.sub] = profile;
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    localStorage.removeItem(LEGACY_SIGNED_OUT_KEY);
    // Mirror the archive into the shell's AsyncStorage so a cleared WebView
    // storage never costs a returning student their profile / onboarding skip.
    notifyNative({ type: 'ksbsa:profiles', profile, profiles });
  } catch {
    // Storage unavailable — the profile lasts for this session only.
  }
}

export function initialsFor(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const first = words[0][0] ?? '';
  const second = words.length > 1 ? (words[words.length - 1][0] ?? '') : '';
  return `${first}${second}`.toUpperCase();
}
