import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ICON_STROKE } from '../lib/icons';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  hint?: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, hint, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <Icon size={30} strokeWidth={ICON_STROKE} className="text-ink" aria-hidden="true" />
      <p className="mt-4 text-[15px] font-semibold text-ink">{title}</p>
      {hint && <p className="mt-1 max-w-[260px] text-[13px] leading-relaxed text-muted">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
