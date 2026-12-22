import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, LayoutGrid, ShieldAlert } from 'lucide-react';
import { Sheet } from '../../components/Sheet';
import { ICON_SIZE, ICON_STROKE } from '../../lib/icons';
import { ExamWatermark } from '../components/ExamWatermark';
import { SubmitSheet } from '../components/SubmitSheet';
import {
  countAnswered,
  formatCountdown,
  getOrderedQuestions,
} from '../lib/examSession';
import { quizDisplay } from '../lib/quizDisplay';
import type { CourseConfig, CourseQuiz, ExamSession, OptionKey } from '../types/exam';

const FIVE_MINUTES_MS = 5 * 60 * 1000;
const ONE_MINUTE_MS = 60 * 1000;
const DISPLAY_LETTERS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];
const QUESTIONS_PER_PAGE = 5;

interface ExamWorkspaceProps {
  course: CourseQuiz;
  config: CourseConfig;
  session: ExamSession;
  remainingMs: number;
  isShielded: boolean;
  dismissShield: () => void;
  onSelectOption: (questionId: number, key: OptionKey) => void;
  onGoToQuestion: (index: number) => void;
  onConfirmSubmit: () => void;
}

export function ExamWorkspace({
  course,
  session,
  remainingMs,
  isShielded,
  dismissShield,
  onSelectOption,
  onGoToQuestion,
  onConfirmSubmit,
}: ExamWorkspaceProps) {
  const questions = useMemo(() => getOrderedQuestions(course, session), [course, session]);
  const total = questions.length;
  const focusIndex = Math.max(0, Math.min(total - 1, session.currentPage ?? 0));
  const pageStart = Math.floor(focusIndex / QUESTIONS_PER_PAGE) * QUESTIONS_PER_PAGE;
  const pageEnd = Math.min(total, pageStart + QUESTIONS_PER_PAGE);
  const pageQuestions = questions.slice(pageStart, pageEnd);
  const isLastPage = pageEnd >= total;
  const isFirstPage = pageStart === 0;
  const answeredCount = countAnswered(session.answers);
  const display = quizDisplay(course);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [navOpen, setNavOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [pageStart]);

  useEffect(() => {
    if (session.status !== 'active') {
      setNavOpen(false);
      setSubmitOpen(false);
    }
  }, [session.status]);

  const isCritical = remainingMs <= ONE_MINUTE_MS;
  const isWarning = remainingMs <= FIVE_MINUTES_MS && !isCritical;
  const tone = isCritical ? 'critical' : isWarning ? 'warn' : 'normal';

  const firstUnansweredNumber =
    questions.findIndex((item) => !session.answers[item.id]) + 1 || null;

  const rangeLabel =
    pageEnd - pageStart === 1
      ? `Question ${pageStart + 1} of ${total}`
      : `Questions ${pageStart + 1}–${pageEnd} of ${total}`;

  const optionsFor = (question: (typeof questions)[number]) => {
    const optionOrder = session.optionOrders?.[question.id];
    return optionOrder && optionOrder.length === question.options.length
      ? optionOrder
          .map((key) => question.options.find((option) => option.key === key))
          .filter((option): option is NonNullable<typeof option> => Boolean(option))
      : question.options;
  };

  const jumpToUnanswered = () => {
    const idx = questions.findIndex((item) => !session.answers[item.id]);
    setSubmitOpen(false);
    if (idx >= 0) onGoToQuestion(idx);
  };

  return (
    <div className="exam-protected relative flex h-full min-h-0 flex-1 flex-col">
      <ExamWatermark
        studentName={session.student.fullName}
        referenceNumber={session.student.indexNumber}
        attemptNumber={session.attemptNumber ?? 1}
      />

      <div className="exam-sheet-content flex min-h-0 flex-1 flex-col">
        <header
          className="flex flex-col gap-2.5 px-5 pb-3"
          style={{ paddingTop: 'calc(var(--safe-top) + 8px)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="min-w-0 truncate font-display text-[13.5px] leading-none font-extrabold tracking-[0.01em] text-blue-ink">
              {display.code}
            </span>

            <div className="flex shrink-0 items-center gap-2">
              <div
                className="quiz-timer"
                data-tone={tone}
                role="timer"
                aria-label={`Time remaining ${formatCountdown(remainingMs)}`}
              >
                <Clock size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
                <span>{formatCountdown(remainingMs)}</span>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setSubmitOpen(true)}
              >
                Submit
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setNavOpen(true)}
                aria-label="Open question list"
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-ink tabular-nums"
              >
                {rangeLabel}
                <LayoutGrid size={ICON_SIZE} strokeWidth={ICON_STROKE} className="text-muted" aria-hidden="true" />
              </button>
              <span className="shrink-0 text-[13px] font-medium text-muted tabular-nums">
                {answeredCount} answered
              </span>
            </div>
            <div className="exam-progress-track mt-2">
              <div
                className="exam-progress-fill"
                style={{ width: `${Math.round((pageEnd / total) * 100)}%` }}
              />
            </div>
          </div>
        </header>

        {(isWarning || isCritical) && (
          <div className="quiz-warn-bar" data-tone={isCritical ? 'critical' : 'warn'} role="status">
            {isCritical
              ? 'Less than 1 minute left. Submit before 00:00.'
              : '5 minutes remaining.'}
          </div>
        )}

        <div ref={scrollRef} className="page-scroll">
          <div key={pageStart} className="page-enter px-5 pt-4 pb-6">
            {pageQuestions.map((question, offset) => {
              const number = pageStart + offset + 1;
              const options = optionsFor(question);
              return (
                <section
                  key={question.id}
                  aria-label={`Question ${number}`}
                  className={
                    offset === 0
                      ? ''
                      : 'mt-7 border-t border-[var(--line-strong)] pt-7'
                  }
                >
                  <p className="text-[18px] leading-[1.45] font-semibold tracking-[-0.012em] text-ink">
                    <span className="mr-1.5 font-display text-[15px] font-extrabold text-blue-ink tabular-nums">
                      {number}.
                    </span>
                    {question.prompt}
                  </p>

                  <div
                    role="group"
                    aria-label={`Options for question ${number}`}
                    className="mt-3.5 space-y-2"
                  >
                    {options.map((option, idx) => {
                      const selected = session.answers[question.id] === option.key;
                      return (
                        <button
                          key={option.key}
                          type="button"
                          className="quiz-option"
                          aria-pressed={selected}
                          onClick={() => onSelectOption(question.id, option.key)}
                        >
                          <span className="quiz-option-letter" aria-hidden="true">
                            {DISPLAY_LETTERS[idx] ?? option.key}
                          </span>
                          <span className="quiz-option-text">{option.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        <div className="dock">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={isFirstPage}
              onClick={() => onGoToQuestion(Math.max(0, pageStart - QUESTIONS_PER_PAGE))}
              className="btn btn-secondary h-12 min-w-0 flex-1 px-3"
            >
              <ChevronLeft size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              <span>Prev</span>
            </button>

            {isLastPage ? (
              <button
                type="button"
                onClick={() => setSubmitOpen(true)}
                className="btn btn-primary h-12 min-w-0 flex-1 px-3"
              >
                <span>Finish</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onGoToQuestion(pageEnd)}
                className="btn btn-primary h-12 min-w-0 flex-1 px-3"
              >
                <span>Next</span>
                <ChevronRight size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      <Sheet
        open={navOpen}
        onClose={() => setNavOpen(false)}
        title="Questions"
        footer={
          <button
            type="button"
            className="btn btn-primary flex-1"
            onClick={() => {
              setNavOpen(false);
              setSubmitOpen(true);
            }}
          >
            Submit quiz
          </button>
        }
      >
        <p className="text-[13.5px] font-medium text-muted tabular-nums">
          {answeredCount} answered · {total - answeredCount} unanswered
        </p>
        <div className="mt-4 grid grid-cols-5 gap-2 pb-2">
          {questions.map((item, i) => {
            const state =
              i === focusIndex ? 'current' : session.answers[item.id] ? 'answered' : 'unanswered';
            return (
              <button
                key={item.id}
                type="button"
                className="nav-tile"
                data-state={state}
                aria-current={i === focusIndex ? 'step' : undefined}
                aria-label={`Question ${i + 1}${state === 'answered' ? ', answered' : state === 'current' ? ', current' : ', unanswered'}`}
                onClick={() => {
                  onGoToQuestion(i);
                  setNavOpen(false);
                }}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </Sheet>

      <SubmitSheet
        open={submitOpen}
        answeredCount={answeredCount}
        totalQuestions={total}
        remainingMs={remainingMs}
        firstUnansweredNumber={firstUnansweredNumber}
        onJumpToUnanswered={jumpToUnanswered}
        onCancel={() => setSubmitOpen(false)}
        onConfirm={() => {
          setSubmitOpen(false);
          onConfirmSubmit();
        }}
      />

      {isShielded && (
        <div className="exam-shield" role="alertdialog" aria-modal="true" aria-labelledby="shield-title">
          <ShieldAlert size={36} strokeWidth={ICON_STROKE} className="text-ink" aria-hidden="true" />
          <h2
            id="shield-title"
            className="mt-5 font-display text-[24px] font-bold tracking-[-0.025em] text-ink"
          >
            Exam view paused
          </h2>
          <p className="mt-2 max-w-[280px] text-[14px] leading-relaxed text-ink-2">
            Screenshots, copying and leaving the app are restricted during this quiz. Return to
            continue.
          </p>
          {(session.shieldCount ?? 0) > 0 && (
            <p className="mt-4 text-[13px] font-semibold text-[var(--danger)] tabular-nums">
              Integrity notice #{session.shieldCount} logged
            </p>
          )}
          <button type="button" className="btn btn-primary mt-6 px-8" onClick={dismissShield}>
            Resume quiz
          </button>
        </div>
      )}
    </div>
  );
}
