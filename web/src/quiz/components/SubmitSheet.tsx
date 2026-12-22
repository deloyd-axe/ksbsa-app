import { Clock, ListChecks } from 'lucide-react';
import { ICON_SIZE, ICON_STROKE } from '../../lib/icons';
import { formatCountdown } from '../lib/examSession';
import { Sheet } from '../../components/Sheet';

interface SubmitSheetProps {
  open: boolean;
  answeredCount: number;
  totalQuestions: number;
  remainingMs: number;
  firstUnansweredNumber: number | null;
  onJumpToUnanswered: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}

export function SubmitSheet({
  open,
  answeredCount,
  totalQuestions,
  remainingMs,
  firstUnansweredNumber,
  onJumpToUnanswered,
  onCancel,
  onConfirm,
}: SubmitSheetProps) {
  const unanswered = Math.max(0, totalQuestions - answeredCount);

  return (
    <Sheet
      open={open}
      onClose={onCancel}
      title="Submit quiz?"
      footer={
        <>
          <button type="button" className="btn btn-secondary flex-1" onClick={onCancel}>
            Keep working
          </button>
          <button type="button" className="btn btn-primary flex-1" onClick={onConfirm}>
            Submit
          </button>
        </>
      }
    >
      <div className="mt-1 grid grid-cols-2 gap-2.5">
        <div className="rounded-[18px] bg-tile px-4 py-3">
          <p className="flex items-center gap-1.5 text-[13px] font-medium text-muted">
            <ListChecks size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
            Answered
          </p>
          <p className="mt-1 font-display text-[22px] leading-none font-extrabold tracking-[-0.02em] text-ink tabular-nums">
            {answeredCount}
            <span className="text-[14px] font-bold text-muted"> / {totalQuestions}</span>
          </p>
        </div>
        <div className="rounded-[18px] bg-tile px-4 py-3">
          <p className="flex items-center gap-1.5 text-[13px] font-medium text-muted">
            <Clock size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
            Time left
          </p>
          <p className="mt-1 font-display text-[22px] leading-none font-extrabold tracking-[-0.02em] text-ink tabular-nums">
            {formatCountdown(remainingMs)}
          </p>
        </div>
      </div>

      {unanswered > 0 && (
        <div className="mt-4 rounded-[18px] bg-[#fdf1dc] px-4 py-3 text-[#8a5408]">
          <p className="text-[13px] font-semibold">
            {unanswered} {unanswered === 1 ? 'question is' : 'questions are'} still unanswered.
          </p>
          {firstUnansweredNumber !== null && (
            <button
              type="button"
              onClick={onJumpToUnanswered}
              className="btn btn-secondary btn-sm mt-2.5"
            >
              Go to question {firstUnansweredNumber}
            </button>
          )}
        </div>
      )}
    </Sheet>
  );
}
