
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import type { StudentLevel } from './profile';

export interface StoredSession { sub: string; email: string; name: string; picture?: string; emailVerified: boolean; signedInAt: number }
export interface UserProfile { sub: string; fullName: string; email: string; level: StudentLevel; indexNumber: string; photo?: string; googlePhoto?: string }

const SESSION_KEY = 'ksbsa-mobile:session';
const PROFILE_KEY = 'ksbsa-mobile:profile';
const PROFILES_KEY = 'ksbsa-mobile:profiles';
export const WEB_APP_URL = (process.env.EXPO_PUBLIC_WEB_APP_URL ?? 'https://deloyd-axe.github.io/ksbsa-app').replace(/\/$/, '');
export const AUTH_REDIRECT = 'ksbsa://auth';

function isProfile(v: unknown): v is UserProfile {
  if (!v || typeof v !== 'object') return false;
  const p = v as Record<string, unknown>;
  return typeof p.sub === 'string' && typeof p.fullName === 'string' && typeof p.email === 'string' && typeof p.level === 'string' && typeof p.indexNumber === 'string';
}

async function readProfilesMap(): Promise<Record<string, UserProfile>> {
  try {
    const raw = await AsyncStorage.getItem(PROFILES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<string, UserProfile> = {};
    for (const [k, v] of Object.entries(parsed ?? {})) if (isProfile(v) && v.sub === k) out[k] = v;
    return out;
  } catch { return {}; }
}

async function saveProfile(profile: UserProfile): Promise<void> {
  const map = await readProfilesMap();
  map[profile.sub] = profile;
  await AsyncStorage.multiSet([[PROFILES_KEY, JSON.stringify(map)], [PROFILE_KEY, JSON.stringify(profile)]]);
}

async function readProfileFor(sub: string): Promise<UserProfile | null> {
  try {
    const activeRaw = await AsyncStorage.getItem(PROFILE_KEY);
    if (activeRaw) {
      const active: unknown = JSON.parse(activeRaw);
      if (isProfile(active) && active.sub === sub) return active;
    }
    const map = await readProfilesMap();
    return map[sub] ?? null;
  } catch { return null; }
}

type SignInOutcome = { status: 'signed-in' } | { status: 'cancelled' } | { status: 'error' };

interface AuthValue {
  ready: boolean;
  session: StoredSession | null;
  profile: UserProfile | null;
  signInWithGoogle: () => Promise<SignInOutcome>;
  completeSignup: (input: { fullName: string; level: StudentLevel; indexNumber?: string }) => Promise<void>;
  updateProfile: (patch: { fullName?: string; level?: StudentLevel; indexNumber?: string; photo?: string | null }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthCtx = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<StoredSession | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(SESSION_KEY);
        if (raw) {
          const s = JSON.parse(raw) as StoredSession;
          if (s && typeof s.sub === 'string') {
            setSession(s);
            setProfile(await readProfileFor(s.sub));
          }
        }
      } catch {}
      setReady(true);
    })();
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<SignInOutcome> => {
    try {
      const start = `${WEB_APP_URL}/sign-in?native=1`;
      const result = await WebBrowser.openAuthSessionAsync(start, AUTH_REDIRECT);
      if (result.type !== 'success' || !result.url) return { status: 'cancelled' };
      const query = result.url.split('?')[1] ?? '';
      const rawSession = query.split('&').map((pair) => pair.split('=')).find(([k]) => k === 'session')?.[1];
      if (!rawSession) return { status: 'error' };
      const identity = JSON.parse(decodeURIComponent(rawSession)) as StoredSession;
      if (!identity || typeof identity.sub !== 'string') return { status: 'error' };
      const next: StoredSession = { ...identity, signedInAt: Date.now() };
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next));
      setSession(next);
      setProfile(await readProfileFor(next.sub));
      return { status: 'signed-in' };
    } catch {
      return { status: 'error' };
    }
  }, []);

  const completeSignup = useCallback(async (input: { fullName: string; level: StudentLevel; indexNumber?: string }) => {
    if (!session) return;
    const created: UserProfile = {
      sub: session.sub,
      fullName: input.fullName.trim() || session.name,
      email: session.email,
      level: input.level,
      indexNumber: (input.indexNumber ?? '').trim().toUpperCase(),
      ...(session.picture ? { googlePhoto: session.picture } : {}),
    };
    await saveProfile(created);
    setProfile(created);
  }, [session]);

  const updateProfile = useCallback(async (patch: { fullName?: string; level?: StudentLevel; indexNumber?: string; photo?: string | null }) => {
    if (!session) return;
    const base: UserProfile = profile ?? { sub: session.sub, fullName: session.name, email: session.email, level: 'level-100', indexNumber: '', ...(session.picture ? { googlePhoto: session.picture } : {}) };
    const next: UserProfile = { ...base };
    if (patch.fullName !== undefined && patch.fullName.trim()) next.fullName = patch.fullName.trim();
    if (patch.level) next.level = patch.level;
    if (patch.indexNumber !== undefined) next.indexNumber = patch.indexNumber.trim().toUpperCase();
    if (patch.photo === null) delete next.photo;
    else if (typeof patch.photo === 'string') next.photo = patch.photo;
    await saveProfile(next);
    setProfile(next);
  }, [session, profile]);

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(SESSION_KEY);
    setSession(null);
    setProfile(null);
  }, []);

  const value = useMemo(() => ({ ready, session, profile, signInWithGoogle, completeSignup, updateProfile, signOut }), [ready, session, profile, signInWithGoogle, completeSignup, updateProfile, signOut]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth(): AuthValue {
  const v = useContext(AuthCtx);
  if (!v) throw new Error('useAuth outside provider');
  return v;
}
