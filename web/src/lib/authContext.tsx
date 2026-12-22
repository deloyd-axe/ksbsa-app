import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  clearSession,
  disableGoogleAutoSelect,
  isGoogleConfigured,
  readSession,
  writeSession,
  type GoogleIdentity,
  type StoredSession,
} from './auth';
import {
  readLegacyProfile,
  readProfile,
  saveProfile,
  type StudentLevel,
  type UserProfile,
} from './profile';

export type SignInResult = { ok: true } | { ok: false; error: string };

interface AuthContextValue {
  /** True once a Google identity has been accepted on this device. */
  session: StoredSession | null;
  /** Account profile; null for a brand-new Google account until signup is completed. */
  profile: UserProfile | null;
  configured: boolean;
  signInWithIdentity: (identity: GoogleIdentity) => SignInResult;
  completeSignup: (input: { fullName?: string; level: StudentLevel; indexNumber?: string }) => void;
  updateProfile: (patch: {
    fullName?: string;
    level?: StudentLevel;
    indexNumber?: string;
    photo?: string | null;
  }) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_KEYS = ['ksbsa-mobile:session', 'ksbsa-mobile:profile', 'ksbsa-mobile:profiles'];

/** Tell the native WebView shell (if embedded) that the session changed. */
function notifyNative(message: Record<string, unknown>): void {
  const bridge = (window as unknown as { ReactNativeWebView?: { postMessage: (data: string) => void } })
    .ReactNativeWebView;
  if (typeof bridge?.postMessage === 'function') bridge.postMessage(JSON.stringify(message));
}

function normalizeRef(value: string | undefined): string {
  return (value ?? '').trim().toUpperCase();
}

function initialProfile(session: StoredSession | null): UserProfile | null {
  if (!session) return null;
  return readProfile(session.sub);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredSession | null>(() => readSession());
  const [profile, setProfile] = useState<UserProfile | null>(() => initialProfile(readSession()));

  // Keep tabs in step when one of them signs in or out, or edits the profile.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && !AUTH_KEYS.includes(event.key)) return;
      const nextSession = readSession();
      setSession(nextSession);
      setProfile(initialProfile(nextSession));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const signInWithIdentity = useCallback((identity: GoogleIdentity): SignInResult => {
    const nextSession: StoredSession = { ...identity, signedInAt: Date.now() };
    writeSession(nextSession);
    setSession(nextSession);
    notifyNative({ type: 'ksbsa:session', session: nextSession });

    // Returning account on this device? Go straight in — no onboarding again.
    const stored = readProfile(nextSession.sub);
    if (stored) {
      setProfile(stored);
      return { ok: true };
    }

    // First Google sign-in: carry over a pre-auth local profile with the same email
    // (level, reference number, uploaded photo), otherwise ask for signup details.
    const legacy = readLegacyProfile();
    if (legacy && legacy.email.trim().toLowerCase() === nextSession.email) {
      const adopted: UserProfile = {
        sub: nextSession.sub,
        fullName: nextSession.name,
        email: nextSession.email,
        level: legacy.level,
        indexNumber: normalizeRef(legacy.indexNumber),
        ...(legacy.photo ? { photo: legacy.photo } : {}),
        ...(nextSession.picture ? { googlePhoto: nextSession.picture } : {}),
      };
      saveProfile(adopted);
      setProfile(adopted);
      return { ok: true };
    }

    setProfile(null);
    return { ok: true };
  }, []);

  const completeSignup = useCallback(
    (input: { fullName?: string; level: StudentLevel; indexNumber?: string }) => {
      if (!session) return;
      const created: UserProfile = {
        sub: session.sub,
        fullName: (input.fullName ?? '').trim() || session.name,
        email: session.email,
        level: input.level,
        indexNumber: normalizeRef(input.indexNumber),
        ...(session.picture ? { googlePhoto: session.picture } : {}),
      };
      saveProfile(created);
      setProfile(created);
    },
    [session],
  );

  const updateProfile = useCallback(
    (patch: {
      fullName?: string;
      level?: StudentLevel;
      indexNumber?: string;
      photo?: string | null;
    }) => {
      if (!session) return;
      const base: UserProfile =
        profile ?? {
          sub: session.sub,
          fullName: session.name,
          email: session.email,
          level: 'level-100',
          indexNumber: '',
          ...(session.picture ? { googlePhoto: session.picture } : {}),
        };
      const next: UserProfile = { ...base };
      if (patch.fullName !== undefined) {
        const name = patch.fullName.trim();
        if (name) next.fullName = name;
      }
      if (patch.level) next.level = patch.level;
      if (patch.indexNumber !== undefined) next.indexNumber = normalizeRef(patch.indexNumber);
      if (patch.photo === null) delete next.photo;
      else if (typeof patch.photo === 'string') next.photo = patch.photo;
      saveProfile(next);
      setProfile(next);
    },
    [session, profile],
  );

  const signOut = useCallback(() => {
    // Signing out ends the Google session only — the profile stays on this device,
    // bound to its Google `sub`, so signing back in skips onboarding.
    clearSession();
    disableGoogleAutoSelect();
    setSession(null);
    setProfile(null);
    notifyNative({ type: 'ksbsa:signed-out' });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      profile,
      configured: isGoogleConfigured(),
      signInWithIdentity,
      completeSignup,
      updateProfile,
      signOut,
    }),
    [session, profile, signInWithIdentity, completeSignup, updateProfile, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
