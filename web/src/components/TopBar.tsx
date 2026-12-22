import { ChevronLeft } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../lib/icons';
import { useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';

interface TopBarProps {
  title: string;
  backTo?: string;
  right?: ReactNode;
}

export function TopBar({ title, backTo, right }: TopBarProps) {
  const navigate = useNavigate();

  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) {
      navigate(-1);
      return;
    }
    // Deep link with no in-app history: fall back to the screen's parent route.
    navigate(backTo ?? '/', { replace: true });
  };

  return (
    <header className="top-bar">
      <button type="button" className="icon-btn icon-btn-fill" onClick={goBack} aria-label="Back">
        <ChevronLeft size={ICON_SIZE} strokeWidth={ICON_STROKE} />
      </button>
      <span className="top-bar-title">{title}</span>
      <div className="top-bar-right">{right}</div>
    </header>
  );
}
