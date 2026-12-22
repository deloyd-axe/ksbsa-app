import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthStage } from '../components/AuthStage';
import { useStableTitle } from '../components/DeviceStage';
import {
  GOOGLE_CLIENT_ID,
  fetchGoogleIdentity,
  isGoogleConfigured,
  loadGoogleIdentity,
} from '../lib/auth';
import { useAuth } from '../lib/authContext';
import { CONTACT_INFO } from '../lib/constants';

type AuthMode = 'signup' | 'signin';

function GoogleMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.62Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.96 10.71a5.41 5.41 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3-2.33Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58Z"
      />
    </svg>
  );
}

export function SignInPage() {
  useStableTitle('Sign in — KSBSA');
  const { session, signInWithIdentity, configured } = useAuth();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // The framed status bar sits over the blue stage — glyphs must go white.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('auth-active');
    return () => root.classList.remove('auth-active');
  }, []);

  // Native app bridge: as soon as a session exists, redirect to the app scheme.
  const nativeBridgeFlag =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('native') === '1';
  useEffect(() => {
    if (!session || !nativeBridgeFlag) return;
    window.location.href = `ksbsa://auth?session=${encodeURIComponent(JSON.stringify(session))}`;
  }, [session, nativeBridgeFlag]);

  // Warm Google's Identity Services script so the popup opens on the first tap.
  useEffect(() => {
    if (!isGoogleConfigured()) return;
    void loadGoogleIdentity().catch(() => {
      // Surfaced when the student taps the button.
    });
  }, []);

  const handleGoogle = async () => {
    if (busy) return;
    setError('');
    if (!isGoogleConfigured()) {
      setError('Google sign-in is not configured for this build.');
      return;
    }
    setBusy(true);
    try {
      const accounts = await loadGoogleIdentity();
      const oauth2 = accounts.oauth2;
      if (!oauth2) throw new Error('Google sign-in failed to start. Try again.');

      const client = oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'openid email profile',
        ux_mode: 'popup',
        callback: (response) => {
          void (async () => {
            if (!response.access_token) {
              setBusy(false);
              setError('Google did not return a sign-in. Try again.');
              return;
            }
            const result = await fetchGoogleIdentity(response.access_token);
            setBusy(false);
            if (!result.ok) {
              setError(result.error);
              return;
            }
            const outcome = signInWithIdentity(result.identity);
            if (!outcome.ok) setError(outcome.error);
          })();
        },
        error_callback: (reason) => {
          setBusy(false);
          if (reason?.type === 'popup_closed') return;
          setError(
            reason?.type === 'popup_failed_to_open'
              ? 'Google sign-in popup was blocked. Allow popups and try again.'
              : 'Google sign-in did not start. Try again.',
          );
        },
      });
      client.requestAccessToken({ prompt: 'select_account' });
    } catch (reason) {
      setBusy(false);
      setError(reason instanceof Error ? reason.message : 'Google sign-in failed to start. Try again.');
    }
  };

  const switchMode = () => {
    setMode((value) => (value === 'signup' ? 'signin' : 'signup'));
    setError('');
  };

  const nativeBridge =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('native') === '1';

  if (session) {
    // Native app bridge (?native=1): hand the session back to the app via its
    // deep link scheme instead of navigating into the web app.
    if (nativeBridge) {
      return (
        <div className="auth-page auth-page--native">
          <div className="auth-panel">
            <span className="auth-badge">Signed in</span>
            <h1 className="auth-panel-title">Returning to the app</h1>
            <p className="auth-switch">
              <a className="auth-switch-btn" href={`ksbsa://auth?session=${encodeURIComponent(JSON.stringify(session))}`}>
                Open KSBSA
              </a>
            </p>
          </div>
        </div>
      );
    }
    // Signed in (or already signed in on this device) → always land on Home;
    // a never-onboarded account is picked up by the gate at "/".
    return <Navigate to="/" replace />;
  }

  const isSignup = mode === 'signup';

  return (
    <div className={nativeBridge ? 'auth-page auth-page--native' : 'auth-page'}>
      {nativeBridge ? null : <AuthStage />}

      <div className="auth-panel">
        <span className="auth-badge">Welcome</span>
        <h1 className="auth-panel-title">{isSignup ? 'Sign up to KSBSA' : 'Sign in to KSBSA'}</h1>

        <div className="auth-actions">
          <button
            type="button"
            className="auth-google-btn"
            onClick={() => void handleGoogle()}
            disabled={busy || !configured}
          >
            <span className="auth-google-g" aria-hidden="true">
              <GoogleMark />
            </span>
            <span>
              {busy
                ? isSignup
                  ? 'Signing up…'
                  : 'Signing in…'
                : isSignup
                  ? 'Sign up with Google'
                  : 'Sign in with Google'}
            </span>
          </button>

          {error ? (
            <p role="alert" className="auth-error">
              {error}
            </p>
          ) : null}
        </div>

        <p className="auth-switch">
          {isSignup ? 'Already have an account?' : 'New to KSBSA?'}{' '}
          <button type="button" className="auth-switch-btn" onClick={switchMode}>
            {isSignup ? 'Sign in' : 'Sign up'}
          </button>
        </p>

        <div className="auth-alt">
          <span>Need help?</span>
          <a className="text-btn" href={CONTACT_INFO.whatsappHref} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
          <span aria-hidden="true">·</span>
          <a className="text-btn" href={CONTACT_INFO.emailHref}>
            Email
          </a>
        </div>
      </div>
    </div>
  );
}
