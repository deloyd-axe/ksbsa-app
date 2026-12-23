import { useEffect, useState } from 'react';
import { Download, MoreVertical, PlusSquare, Share, X } from 'lucide-react';
import { asset } from '../lib/asset';
import { detectPlatform, hasNativeBridge } from '../lib/downloadFolder';

const SESSION_KEY = 'ksbsa-mobile:install-prompt-seen';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(display-mode: standalone)').matches) return true;
  return (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function isNativeWebView(): boolean {
  if (typeof window === 'undefined') return false;
  if (hasNativeBridge()) return true;
  const w = window as unknown as {
    ReactNativeWebView?: unknown;
    __ksbsaShell?: unknown;
  };
  return Boolean(w.ReactNativeWebView || w.__ksbsaShell);
}

function isMobileBrowser(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const mobileUa = /iPhone|iPad|iPod|Android|Mobile/i.test(ua);
  const touch = navigator.maxTouchPoints > 0;
  return window.innerWidth < 768 && (mobileUa || touch);
}

/**
 * Brief bottom-sheet guide shown once per cold mobile web visit (sessionStorage)
 * when the app is not yet installed as a standalone PWA or running in the APK.
 * Displays separate Android and iOS (Safari) instructions since install steps differ.
 */
export function InstallAppPrompt() {
  const [open, setOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [platform, setPlatform] = useState<'android' | 'ios' | 'desktop'>('desktop');

  useEffect(() => {
    if (isStandalone() || isNativeWebView() || !isMobileBrowser()) return;

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      alreadySeen = false;
    }
    if (alreadySeen) return;

    setPlatform(detectPlatform());

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setDeferredPrompt(null);
      setOpen(false);
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // Ignore storage errors in private mode.
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    const timer = window.setTimeout(() => setOpen(true), 600);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const dismiss = () => {
    setOpen(false);
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors in private mode.
    }
  };

  const triggerInstall = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } finally {
      setDeferredPrompt(null);
      dismiss();
    }
  };

  // Let hardware Back close the install sheet instead of exiting the browser page.
  useEffect(() => {
    if (!open) return;
    const token = 'install-sheet';
    let pushed = false;
    let closedByPop = false;
    try {
      window.history.pushState({ ...(window.history.state ?? {}), __ksbsaInstallSheet: token }, '');
      pushed = true;
    } catch {
      // Ignore history errors.
    }

    const onPopState = () => {
      const st = window.history.state as { __ksbsaInstallSheet?: string } | null;
      if (pushed && st?.__ksbsaInstallSheet !== token) {
        pushed = false;
        closedByPop = true;
        setOpen(false);
        try {
          window.sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
          // Ignore storage errors.
        }
      }
    };
    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('popstate', onPopState);
      const st = window.history.state as { __ksbsaInstallSheet?: string } | null;
      if (pushed && !closedByPop && st?.__ksbsaInstallSheet === token) {
        pushed = false;
        window.history.back();
      }
    };
  }, [open]);

  if (!open) return null;

  const isIosFirst = platform === 'ios';

  const androidBlock = (
    <div key="android" className="rounded-[18px] bg-tile p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-display text-[12px] font-extrabold uppercase tracking-[0.04em] text-blue-ink">
          Android (Chrome / Edge)
        </span>
        {platform === 'android' && (
          <span className="rounded-full bg-blue-tint px-2 py-0.5 text-[10px] font-bold text-blue-ink">
            Your device
          </span>
        )}
      </div>
      {deferredPrompt ? (
        <button
          type="button"
          onClick={() => void triggerInstall()}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-blue text-[14px] font-bold text-white active:scale-[0.98]"
        >
          <Download size={16} strokeWidth={2.2} aria-hidden="true" />
          Install app
        </button>
      ) : (
        <ol className="space-y-1.5 text-[12.5px] leading-snug text-ink">
          <li className="flex items-center gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-tint text-[11px] font-extrabold text-blue-ink">
              1
            </span>
            <span className="flex flex-wrap items-center gap-1">
              Tap the browser menu
              <MoreVertical size={13} strokeWidth={2.2} className="inline text-blue-ink" aria-hidden="true" />
            </span>
          </li>
          <li className="flex items-center gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-tint text-[11px] font-extrabold text-blue-ink">
              2
            </span>
            <span>
              Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>
            </span>
          </li>
          <li className="flex items-center gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-tint text-[11px] font-extrabold text-blue-ink">
              3
            </span>
            <span>
              Confirm <strong>Install</strong>
            </span>
          </li>
        </ol>
      )}
    </div>
  );

  const iosBlock = (
    <div key="ios" className="rounded-[18px] bg-tile p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-display text-[12px] font-extrabold uppercase tracking-[0.04em] text-blue-ink">
          iPhone / iPad (Safari)
        </span>
        {platform === 'ios' && (
          <span className="rounded-full bg-blue-tint px-2 py-0.5 text-[10px] font-bold text-blue-ink">
            Your device
          </span>
        )}
      </div>
      <ol className="space-y-1.5 text-[12.5px] leading-snug text-ink">
        <li className="flex items-center gap-2">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-tint text-[11px] font-extrabold text-blue-ink">
            1
          </span>
          <span className="flex flex-wrap items-center gap-1">
            Tap <strong>Share</strong>
            <Share size={13} strokeWidth={2.2} className="inline text-blue-ink" aria-hidden="true" />
            in Safari
          </span>
        </li>
        <li className="flex items-center gap-2">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-tint text-[11px] font-extrabold text-blue-ink">
            2
          </span>
          <span className="flex flex-wrap items-center gap-1">
            Tap <strong>Add to Home Screen</strong>
            <PlusSquare size={13} strokeWidth={2.2} className="inline text-blue-ink" aria-hidden="true" />
          </span>
        </li>
        <li className="flex items-center gap-2">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-tint text-[11px] font-extrabold text-blue-ink">
            3
          </span>
          <span>
            Tap <strong>Add</strong> at top right
          </span>
        </li>
      </ol>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ksbsa-install-title"
      onClick={dismiss}
    >
      <div
        className="w-full max-w-[420px] rounded-[26px] bg-surface p-5 shadow-2xl"
        style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={asset('/images/ksb-icon-blue.png')}
              alt=""
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 rounded-[12px]"
            />
            <div>
              <h2
                id="ksbsa-install-title"
                className="font-display text-[17px] leading-tight font-extrabold tracking-[-0.02em] text-ink"
              >
                Install KSBSA App
              </h2>
              <p className="mt-0.5 text-[12px] font-medium text-muted">
                Steps differ slightly between Android and iOS.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close install instructions"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-tile text-muted active:scale-95"
          >
            <X size={16} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3.5 space-y-2.5">
          {isIosFirst ? [iosBlock, androidBlock] : [androidBlock, iosBlock]}
        </div>

        <button
          type="button"
          onClick={dismiss}
          className="mt-3 flex h-11 w-full items-center justify-center rounded-full bg-tile text-[14px] font-bold text-ink active:scale-[0.98]"
        >
          {deferredPrompt ? 'Not now' : 'Got it'}
        </button>
      </div>
    </div>
  );
}
