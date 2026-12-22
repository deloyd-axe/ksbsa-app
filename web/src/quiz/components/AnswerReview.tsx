import { useMemo, useState } from 'react';
import { Check, Minus, X } from 'lucide-react';
import type { OptionKey, QuizQuestion } from '../types/exam';

type ReviewFilter = 'all' | 'wrong' | 'correct' | 'skipped';

interface AnswerReviewProps {
  questions: QuizQuestion[];
  answers: Record<number, OptionKey>;
  optionOrders?: Record<number, OptionKey[]>;
}

const DISPLAY_LETTERS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];

export function AnswerReview({ questions, answers, optionOrders }: AnswerReviewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const evaluated = useMemo(
    () =>
      questions.map((question, index) => {
        const selectedKey = answers[question.id];
        const status: 'correct' | 'wrong' | 'skipped' = !selectedKey
          ? 'skipped'
          : selectedKey === question.correctOption
            ? 'correct'
            : 'wrong';
        return { question, displayNumber: index + 1, selectedKey, status };
      }),
    [questions, answers],
  );

  const counts = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    for (const item of evaluated) {
      if (item.status === 'correct') correct += 1;
      else if (item.status === 'wrong') wrong += 1;
      else skipped += 1;
    }
    return { all: evaluated.length, correct, wrong, skipped };
  }, [evaluated]);

  const visibleItems = useMemo(
    () => (filter === 'all' ? evaluated : evaluated.filter((item) => item.status === filter)),
    [evaluated, filter],
  );

  const filters: Array<{ key: ReviewFilter; label: string; count: number }> = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'wrong', label: 'Wrong', count: counts.wrong },
    { key: 'correct', label: 'Correct', count: counts.correct },
    ...(counts.skipped > 0
      ? [{ key: 'skipped' as const, label: 'Skipped', count: counts.skipped }]
      : []),
  ];

  return (
    <div>
      <div className="scrollbar-none -mx-5 flex items-center gap-2 overflow-x-auto px-5 pb-1">
        {filters.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className="chip shrink-0"
            aria-pressed={filter === tab.key}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {visibleItems.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">No questions in this filter.</p>
      ) : (
        <ol className="mt-4 space-y-4">
          {visibleItems.map(({ question, displayNumber, selectedKey, status }) => {
            const order = optionOrders?.[question.id];
            const orderedOptions =
              order && order.length === question.options.length
                ? order
                    .map((key) => question.options.find((option) => option.key === key))
                    .filter((option): option is NonNullable<typeof option> => Boolean(option))
                : question.options;

            return (
              <li key={question.id} className="rounded-[20px] bg-tile p-4">
                <div className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      status === 'correct'
                        ? 'bg-[color-mix(in_srgb,var(--success)_16%,transparent)] text-[var(--success)]'
                        : status === 'wrong'
                          ? 'bg-[color-mix(in_srgb,var(--danger)_14%,transparent)] text-[var(--danger)]'
                          : 'bg-field text-muted'
                    }`}
                  >
                    {status === 'correct' ? (
                      <Check size={14} strokeWidth={2.6} />
                    ) : status === 'wrong' ? (
                      <X size={14} strokeWidth={2.6} />
                    ) : (
                      <Minus size={14} strokeWidth={2.6} />
                    )}
                  </span>
                  <p className="text-[15px] leading-snug font-semibold text-ink">
                    <span className="text-muted tabular-nums">{displayNumber}.</span> {question.prompt}
                  </p>
                </div>

                <div className="mt-3 space-y-1.5">
                  {orderedOptions.map((option, idx) => {
                    const isCorrect = option.key === question.correctOption;
                    const isChosen = option.key === selectedKey;
                    const state = isCorrect ? 'correct' : isChosen ? 'wrong' : 'neutral';
                    const letter = DISPLAY_LETTERS[idx] ?? option.key;
                    return (
                      <div key={option.key} className="review-option" data-state={state}>
                        <span className="review-letter" aria-hidden="true">
                          {letter}
                        </span>
                        <span className="min-w-0 flex-1">{option.text}</span>
                        {isCorrect && (
                          <span className="shrink-0 self-center text-[12px] font-bold text-[var(--success)]">
                            Correct
                          </span>
                        )}
                        {isChosen && !isCorrect && (
                          <span className="shrink-0 self-center text-[12px] font-bold text-[var(--danger)]">
                            Your answer
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
