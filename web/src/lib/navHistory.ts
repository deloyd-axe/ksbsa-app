import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';

const MAX_STACK = 60;
const SCROLL_KEY_PREFIX = 'ksbsa-scroll:';

const keyStack: string[] = [];
const scrollMemory = new Map<string, number>();

function readScroll(key: string): number {
  const mem = scrollMemory.get(key);
  if (typeof mem === 'number') return mem;
  try {
    const raw = window.sessionStorage.getItem(SCROLL_KEY_PREFIX + key);
    const num = raw ? Number(raw) : 0;
    return Number.isFinite(num) && num > 0 ? num : 0;
  } catch {
    return 0;
  }
}

function writeScroll(key: string, value: number): void {
  const safe = Math.max(0, Math.round(value));
  scrollMemory.set(key, safe);
  try {
    window.sessionStorage.setItem(SCROLL_KEY_PREFIX + key, String(safe));
  } catch {
    // Ignore storage quota errors in private mode.
  }
}

/** True whenever we have a genuine previous in-app route to pop back to. */
export function canGoBackInApp(): boolean {
  if (keyStack.length > 1) return true;
  const idx = (window.history.state as { idx?: number } | null)?.idx;
  return typeof idx === 'number' && idx > 0;
}

/**
 * Shared Back helper for TopBar / SearchPage.
 * Always steps back sequentially through real visited routes first, and only
 * falls back to `fallback` when the user landed directly on a deep link.
 */
export function useSmartBack(fallback = '/'): () => void {
  const navigate = useNavigate();
  return useCallback(() => {
    if (canGoBackInApp()) {
      navigate(-1);
      return;
    }
    navigate(fallback, { replace: true });
  }, [navigate, fallback]);
}

/**
 * Tracks the real sequence of visited React Router location keys so Back stays
 * accurate even when bottom sheets or PWA history guards touch `history.state`.
 */
export function NavigationTracker() {
  const location = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    const k = location.key || 'default';
    if (keyStack.length === 0) {
      keyStack.push(k);
      return;
    }
    if (navType === 'PUSH') {
      if (keyStack[keyStack.length - 1] !== k) {
        keyStack.push(k);
        if (keyStack.length > MAX_STACK) keyStack.shift();
      }
      return;
    }
    if (navType === 'REPLACE') {
      keyStack[keyStack.length - 1] = k;
      return;
    }
    // POP: walk the tracked stack back to the popped key if known.
    const found = keyStack.lastIndexOf(k);
    if (found >= 0) {
      keyStack.length = found + 1;
    } else {
      keyStack.length = 0;
      keyStack.push(k);
    }
  }, [location.key, navType]);

  return null;
}

/**
 * Saves and restores `.page-scroll` vertical offsets per React Router location key
 * so going Back from a course/lecturer returns to the exact scroll position.
 */
export function ScrollMemory() {
  const location = useLocation();
  const navType = useNavigationType();
  const activeKeyRef = useRef(location.key || 'default');
  activeKeyRef.current = location.key || 'default';

  // Continuously save scrollTop for the active route's `.page-scroll` container.
  useEffect(() => {
    let raf = 0;
    const onScroll = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || !target.classList.contains('page-scroll')) return;
      const top = target.scrollTop;
      const k = activeKeyRef.current;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        writeScroll(k, top);
      });
    };

    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener('scroll', onScroll, true);
    };
  }, []);

  // Restore scrollTop on POP, or reset to top on PUSH.
  useEffect(() => {
    const key = location.key || 'default';

    if (navType === 'PUSH') {
      const scroller = document.querySelector('.page-scroll') as HTMLElement | null;
      if (scroller) scroller.scrollTop = 0;
      return;
    }

    if (navType !== 'POP') return;

    const target = readScroll(key);
    if (target <= 0) return;

    let cancelled = false;
    let attempts = 0;

    const tryRestore = () => {
      if (cancelled) return;
      const scroller = document.querySelector('.page-scroll') as HTMLElement | null;
      if (scroller) {
        const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        if (max >= target - 4) {
          scroller.scrollTop = target;
          return;
        }
        scroller.scrollTop = max;
      }
      attempts += 1;
      if (attempts < 30) {
        window.setTimeout(tryRestore, 50);
      }
    };

    requestAnimationFrame(tryRestore);
    return () => {
      cancelled = true;
    };
  }, [location.key, navType]);

  return null;
}
