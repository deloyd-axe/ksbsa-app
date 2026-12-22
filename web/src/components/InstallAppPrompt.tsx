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
 */
export function InstallAppPrompt() {
  const [open, setOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [platform, setPlatform] = useState<'android' | 'ios' | 'desktop'>('desktop');

  useEffect(() => {
    if (isStandalone() || isNativeWebView() || !isMobileBrowser()) return;

    // Only skip if dismissed earlier in this exact browser session (shows again on a cold visit).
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

  if (!open) return null;

  const isIos = platform === 'ios';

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
              <p className="mt-0.5 text-[12.5px] font-medium text-muted">
                Add it to your home screen for quick, full-screen access.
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

        {deferredPrompt ? (
          <button
            type="button"
            onClick={() => void triggerInstall()}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-blue text-[15px] font-bold text-white active:scale-[0.98]"
          >
            <Download size={17} strokeWidth={2.2} aria-hidden="true" />
            Install app
          </button>
        ) : (
          <ol className="mt-4 space-y-2 rounded-[18px] bg-tile p-3.5 text-[13px] text-ink">
            {isIos ? (
              <>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-tint text-[11.5px] font-extrabold text-blue-ink">
                    1
                  </span>
                  <span className="flex flex-wrap items-center gap-1">
                    Tap the <strong>Share</strong> icon
                    <Share size={14} strokeWidth={2.2} className="inline text-blue-ink" aria-hidden="true" />
                    in Safari
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-tint text-[11.5px] font-extrabold text-blue-ink">
                    2
                  </span>
                  <span className="flex flex-wrap items-center gap-1">
                    Scroll and tap <strong>Add to Home Screen</strong>
                    <PlusSquare size={14} strokeWidth={2.2} className="inline text-blue-ink" aria-hidden="true" />
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-tint text-[11.5px] font-extrabold text-blue-ink">
                    3
                  </span>
                  <span>
                    Tap <strong>Add</strong> in the top-right corner
                  </span>
                </li>
              </>
            ) : (
              <>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-tint text-[11.5px] font-extrabold text-blue-ink">
                    1
                  </span>
                  <span className="flex flex-wrap items-center gap-1">
                    Tap your browser menu
                    <MoreVertical size={14} strokeWidth={2.2} className="inline text-blue-ink" aria-hidden="true" />
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-tint text-[11.5px] font-extrabold text-blue-ink">
                    2
                  </span>
                  <span>
                    Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-tint text-[11.5px] font-extrabold text-blue-ink">
                    3
                  </span>
                  <span>
                    Confirm <strong>Install</strong> to place it on your home screen
                  </span>
                </li>
              </>
            )}
          </ol>
        )}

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
