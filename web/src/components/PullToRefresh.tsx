import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { clearApiCache, fetchCourses, fetchResources } from '../lib/api';

const REFRESH_EVENT = 'ksbsa:refresh';
const PULL_THRESHOLD = 56;
const MAX_PULL = 86;
const MIN_SPIN_MS = 550;

/** Subscribes a page to global pull-to-refresh gestures; increments on each refresh. */
export function useRefreshTick(): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const onRefresh = () => setTick((n) => n + 1);
    window.addEventListener(REFRESH_EVENT, onRefresh);
    return () => window.removeEventListener(REFRESH_EVENT, onRefresh);
  }, []);
  return tick;
}

function isHorizontalScrollable(target: EventTarget | null): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node && !node.classList.contains('page-scroll')) {
    if (node.scrollWidth > node.clientWidth + 2) {
      const style = window.getComputedStyle(node);
      if (style.overflowX === 'auto' || style.overflowX === 'scroll') return true;
    }
    node = node.parentElement;
  }
  return false;
}

/**
 * Global touch pull-to-refresh for the main consumer app.
 * Uses composite-only transforms on a floating circular indicator so
 * normal scrolling stays native and smooth at 60fps.
 */
export function PullToRefresh() {
  const { pathname } = useLocation();
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    engaged: boolean;
    startY: number;
    startX: number;
    scroller: HTMLElement | null;
    crossed: boolean;
    pull: number;
  }>({
    active: false,
    engaged: false,
    startY: 0,
    startX: 0,
    scroller: null,
    crossed: false,
    pull: 0,
  });

  const refreshingRef = useRef(false);
  refreshingRef.current = refreshing;

  useEffect(() => {
    const onTouchStart = (event: TouchEvent) => {
      if (refreshingRef.current || event.touches.length !== 1) return;
      // Never disturb an active quiz exam or open sheet/dialog.
      if (pathRef.current.startsWith('/quiz/')) return;
      if (document.querySelector('.sheet-root, [role="dialog"]')) return;

      const target = event.target as HTMLElement | null;
      const scroller = target?.closest?.('.page-scroll') as HTMLElement | null;
      if (!scroller || scroller.scrollTop > 0) return;
      if (isHorizontalScrollable(target)) return;

      const touch = event.touches[0];
      dragRef.current = {
        active: true,
        engaged: false,
        startY: touch.clientY,
        startX: touch.clientX,
        scroller,
        crossed: false,
        pull: 0,
      };
    };

    const onTouchMove = (event: TouchEvent) => {
      const drag = dragRef.current;
      if (!drag.active || !drag.scroller || refreshingRef.current) return;

      if (drag.scroller.scrollTop > 0) {
        drag.active = false;
        drag.pull = 0;
        setPull(0);
        return;
      }

      const touch = event.touches[0];
      const dy = touch.clientY - drag.startY;
      const dx = touch.clientX - drag.startX;

      if (!drag.engaged) {
        if (dy < 8) return;
        if (Math.abs(dx) > dy * 0.7) {
          drag.active = false;
          return;
        }
        drag.engaged = true;
      }

      if (dy <= 0) {
        drag.pull = 0;
        setPull(0);
        return;
      }

      if (event.cancelable) event.preventDefault();

      const damped = Math.min(MAX_PULL, Math.pow(dy, 0.8) * 2.1);
      drag.pull = damped;
      setPull(damped);

      if (!drag.crossed && damped >= PULL_THRESHOLD) {
        drag.crossed = true;
        try {
          navigator.vibrate?.(8);
        } catch {
          // Ignore unsupported vibrate API.
        }
      } else if (drag.crossed && damped < PULL_THRESHOLD) {
        drag.crossed = false;
      }
    };

    const finish = () => {
      const drag = dragRef.current;
      if (!drag.active) return;
      const shouldRefresh = drag.engaged && drag.pull >= PULL_THRESHOLD && !refreshingRef.current;
      drag.active = false;
      drag.engaged = false;
      drag.scroller = null;
      drag.crossed = false;
      drag.pull = 0;

      if (!shouldRefresh) {
        setPull(0);
        return;
      }

      setRefreshing(true);
      setPull(PULL_THRESHOLD);

      const startedAt = Date.now();
      clearApiCache();
      window.dispatchEvent(new CustomEvent(REFRESH_EVENT));

      void Promise.allSettled([fetchCourses(), fetchResources()]).finally(() => {
        const wait = Math.max(0, MIN_SPIN_MS - (Date.now() - startedAt));
        window.setTimeout(() => {
          setRefreshing(false);
          setPull(0);
        }, wait);
      });
    };

    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('touchend', finish, { passive: true });
    document.addEventListener('touchcancel', finish, { passive: true });

    return () => {
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', finish);
      document.removeEventListener('touchcancel', finish);
    };
  }, []);

  const visible = pull > 2 || refreshing;
  const progress = Math.min(1, pull / PULL_THRESHOLD);
  const translateY = refreshing ? PULL_THRESHOLD : pull;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-1/2 top-0 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-surface text-blue-ink shadow-[0_6px_20px_rgba(0,0,0,0.14)]"
      style={{
        top: 'calc(var(--safe-top, env(safe-area-inset-top, 0px)) - 42px)',
        opacity: visible ? Math.min(1, progress * 1.15) : 0,
        transform: `translate3d(-50%, ${translateY}px, 0) scale(${0.75 + progress * 0.25})`,
        transition: dragRef.current.engaged && !refreshing
          ? 'none'
          : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease',
      }}
    >
      <RefreshCw
        size={18}
        strokeWidth={2.4}
        className={refreshing ? 'animate-spin' : ''}
        style={
          refreshing
            ? undefined
            : { transform: `rotate(${Math.round(progress * 270)}deg)` }
        }
      />
    </div>
  );
}
