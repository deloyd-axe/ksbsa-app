import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { X } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

const CLOSE_MS = 300;

export function Sheet({ open, onClose, title, children, footer }: SheetProps) {
  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ startY: 0, lastY: 0, startTime: 0, active: false });
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const sheetTokenRef = useRef(`sheet-${Math.random().toString(36).slice(2, 9)}`);
  const pushedHistoryRef = useRef(false);
  const closedByPopRef = useRef(false);
  const titleId = `sheet-title-${title.replace(/\s+/g, '-').toLowerCase()}`;

  useEffect(() => {
    if (open) {
      setMounted(true);
      setDragY(0);
      const raf = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(raf);
    }

    setEntered(false);
    const timer = window.setTimeout(() => setMounted(false), CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open || !mounted) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCloseRef.current();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    // Push a history entry so the hardware/OS back button closes the sheet first.
    const token = sheetTokenRef.current;
    closedByPopRef.current = false;
    pushedHistoryRef.current = false;
    try {
      window.history.pushState({ ...(window.history.state ?? {}), __ksbsaSheet: token }, '');
      pushedHistoryRef.current = true;
    } catch {
      // Ignore history errors in restricted contexts.
    }

    const onPopState = () => {
      const current = window.history.state as { __ksbsaSheet?: string } | null;
      if (pushedHistoryRef.current && current?.__ksbsaSheet !== token) {
        pushedHistoryRef.current = false;
        closedByPopRef.current = true;
        onCloseRef.current();
      }
    };
    window.addEventListener('popstate', onPopState);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('popstate', onPopState);
      if (pushedHistoryRef.current && !closedByPopRef.current) {
        const current = window.history.state as { __ksbsaSheet?: string } | null;
        if (current?.__ksbsaSheet === token) {
          pushedHistoryRef.current = false;
          window.history.back();
        }
      }
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, mounted]);

  if (!mounted) return null;

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      startY: event.clientY,
      lastY: event.clientY,
      startTime: performance.now(),
      active: true,
    };
    setDragging(true);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    drag.current.lastY = event.clientY;
    const raw = event.clientY - drag.current.startY;
    // Upward drag is possible but rubber-banded — the sheet has nowhere above to go.
    setDragY(raw < 0 ? raw * 0.3 : raw);
  };

  const endDrag = () => {
    if (!drag.current.active) return;
    drag.current.active = false;
    setDragging(false);

    const elapsed = Math.max(1, performance.now() - drag.current.startTime);
    const velocity = (drag.current.lastY - drag.current.startY) / elapsed; // px per ms
    if (dragY > 120 || velocity > 0.55) {
      onClose();
    } else {
      setDragY(0);
    }
  };

  const panelStyle = dragging ? { transform: `translateY(${dragY}px)` } : undefined;

  return (
    <div className="sheet-root">
      <div
        className="sheet-backdrop"
        data-open={entered}
        onClick={onClose}
        style={{ touchAction: 'none' }}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        className="sheet-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-open={entered}
        data-dragging={dragging}
        style={panelStyle}
      >
        <div
          className="sheet-grabber"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <span aria-hidden="true" />
        </div>

        <div className="sheet-head">
          <h2 id={titleId} className="sheet-title">
            {title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="icon-btn -mt-2 -mr-2"
          >
            <X size={ICON_SIZE} strokeWidth={ICON_STROKE} />
          </button>
        </div>

        <div className="sheet-body">{children}</div>

        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </div>
  );
}
