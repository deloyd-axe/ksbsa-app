# Quiz / exam module inside the mobile app

Recipes for folding a separate quiz or exam-tool repo into the main-user mobile app so the user never leaves the app.

## Module layout

```
src/quiz/
  data/        quiz banks + courses.ts copied from the exam repo
  types/exam.ts
  lib/         examSession.ts, supabaseRest.ts, examProtection.ts, quizDisplay.ts
  components/  ExamWorkspace, SubmitSheet, AnswerReview, ExamWatermark, QuizRow
  pages/       QuizzesPage, QuizSemestersPage, QuizListPage, QuizPage, ResultsPage
```

Copy the exam repo's files as-is so their relative imports keep working, then adapt only the entry points that talked to a server the mobile app does not have.

## Data adaptation

- Keep the original `title` string for submission records (`courseTitle`); add a display helper (`quizDisplay`) that returns a plain blue code plus a title-cased name: strip the `CODE:` prefix, keep short all-caps acronyms (ICT, HRM), lowercase small words unless first/last, and strip a trailing `— PART n` when the code already reads `Part n`. The code is plain text in the blue display face — never a pill badge.
- Add `semester: 'sem-1' | 'sem-2'` to each quiz and take the values from the product's own course records (API or DB seed migrations) so it matches what students see in Library. If the records leave one bucket empty, show the empty state — do not invent semester assignments.
- Map year to level as `year-1/2/3` → `Level 100/200/300`; list all three levels in the chooser even when a level has no quizzes yet (`No quizzes yet`), and let it drill to the empty state. Never show both “Year 1” and “Level 100” (synonyms).
- Delete FAQ/rule strings and constants from the copied data that describe the old UI (e.g. 5-per-page paging, rules the check-in form already enforces) so stale copy cannot resurface.

## Routes

| Route | Shell | Screen |
| --- | --- | --- |
| `/quizzes` | inside `AppShell` | level chooser: index rows for `Level 100`, `Level 200`, `Level 300` with count or `No quizzes yet`; resume row when an attempt is active |
| `/quizzes/:level` | pushed (`TopBar` back returns to the previous page; falls back to `/quizzes`) | semester chooser: index rows `Semester 1` / `Semester 2` with counts |
| `/quizzes/:level/:semester` | pushed | filtered `QuizRow` index list; `EmptyState` when empty. No semester chip row — back returns to the semester chooser. |
| `/quiz/:slug` | pushed, no tab bar | one route, four states: check-in, active, submitted, expired |
| `/quizzes/results` | pushed | lookup by name / reference / `KSB-…` receipt; on-device attempt rows open the review sheet |

Lazy-load all quiz routes with `React.lazy` + `Suspense`; never import quiz data from Home/Past Questions just for a count (that drags the question banks into the main chunk). Quiz banks ~400 kB minified / ~115 kB gzip belong in their own chunk.

## Session and storage adaptation

- Local-first: sessions and submissions live in `localStorage` (`ksb_exam_session_v1:<slug>`, `ksb_exam_submissions_v1`, `ksb_exam_config_v1`).
- If the copied `supabaseRest.ts` is configured (`VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` or `VITE_SUPABASE_ANON_KEY`), fetch configs and mirror submissions; without those vars, `postSubmissionToServer` returns `true` so records are marked synced-locally instead of looping on pending sync. Show “Saved on this device.” when unconfigured.
- Drop `/api/config` and `/api/submissions` fetches that only existed in the exam repo's own server.
- Attempt limit counts submissions per student (index number, or name when index is blank) before starting and before retake.
- Receipt PDF export needs `jspdf`, which is usually absent from the mobile dependency tree; skip it or add the dependency explicitly rather than porting dead imports.

## Browsing — index rows, not cards

- Lists reuse the Library's `.course-row` / `.course-code` / `.course-title` / `.course-meta` classes inside `sheet-card divide-line`: blue code inline with the title, one meta line (`140 questions · 2 hr`), chevron at right. No per-item tile, no icon, no source label, and no repeated global fact such as “2 attempts” (it is the same for every quiz — state it once at check-in).
- Choosers (levels, semesters) use the same row with the option as a 19px display label and count + chevron at the right.
- Empty states use the shared `EmptyState` component with an `All levels` / other-semester shortcut; no boxed filler card.

## Check-in briefing

- Header: plain blue code + semester meta, title, source label, then one meta line `N questions · duration · attempts` (no stat tiles).
- Rules: plain list with small muted bullets — no boxed tile and no section heading; trim rules to facts the form does not already enforce.
- Form: labelled `.field-input` fields; consent checkbox row without a container; sticky `Start quiz` dock. Copy: “Start the timer now — it does not pause.”

## Mobile exam workspace

- Header: plain blue code at left; countdown text (clock + `mm:ss`, `role="timer"`, tabular numerals) + `Submit` primary pill at right. The countdown is plain ink and only takes a tinted pill at 5 minutes (amber) and 1 minute (red + blink; disabled under `prefers-reduced-motion`).
- Paging: `QUESTIONS_PER_PAGE = 5`. Derive the page from the stored focus index — `const focusIndex = Math.max(0, Math.min(total - 1, session.currentPage ?? 0)); const pageStart = Math.floor(focusIndex / 5) * 5; const pageEnd = Math.min(total, pageStart + 5)` — so `session.currentPage` stays a question index and save/resume code needs no change.
- Progress row: `Questions 1–5 of N` (single-question case `Question 1 of 1`) as a button that opens the question-grid sheet (small grid icon after the label) and `n answered` at right; progress track width = `pageEnd / total`. The timer locks at 00:00 (`status: 'expired'`, submission not accepted).
- Each page renders 5 question blocks separated by `border-t border-[var(--line-strong)]` hairlines; prompt 18px/600 with a blue display-field number; compact option cards (`min-height: 52px; padding: 12px 14px; border-radius: 16px`) keep `aria-pressed`; letter circles A–E map to the shuffled display order from `session.optionOrders` per question; no right/wrong styling until submit.
- Bottom dock holds only `Prev` and `Next`, moving one page at a time (`onGoToQuestion(pageStart - 5)` / `onGoToQuestion(pageEnd)`; Prev disabled on the first page, `Finish` opens the submit sheet on the last page). No centre navigator button and no footer hint line.
- Scroll reset: ref on `.page-scroll`, `useEffect(() => scrollRef.current?.scrollTo({ top: 0 }), [pageStart])`, and key the page container with `pageStart` for the entrance animation.
- Question-grid sheet: 5-column grid of tiles, states `current` (focus index, solid accent), `answered` (tint), `unanswered` (field); tapping a tile sets `session.currentPage = i` so it lands on the page containing that question; footer `Submit quiz`.
- Submit sheet: two stat tiles (answered count, time left), an amber note with `Go to question N` only when something is unanswered, `Keep working` + `Submit`.
- Integrity: port the exam repo's protection hook unchanged (DOM blackout class, blocked copy/cut/paste/contextmenu/selectstart, focus poll, 3-finger touch, capture shortcuts) and render a full-screen shield with a single `Resume quiz` action; show `Integrity notice #n logged` when `shieldCount > 0`. Watermark is a shifted diagonal SVG tile of student name + reference + time in a very low-opacity accent tint.

## Result screen

- Plain blue code + `Attempt n of N` meta, then the quiz title.
- Score as large plain display type (≈56px, black weight) with `/ total` muted and the percentage in blue at the right — no score tile.
- Facts as an unboxed two-column `<dl>` grid: Name, Reference, Answered, Time taken, Receipt ID spanning two columns in blue. Omit Attempt (it is already in the meta line).
- `Saved on this device.` when Supabase is unconfigured; retry strip only when configured and pending.
- Actions: `Review answers` primary when the score is visible, `Retake quiz (attempt n of N)` secondary when allowed, `Results` secondary block; no `All quizzes` button (top-bar back returns to quizzes).

## Results lookup

- Search field (placeholder `Name, reference or ID`) + `Check` pill, no lead paragraph.
- `sheet-card divide-line` of result rows: code + title, meta `Attempt n · date · time`, receipt line in blue, score/percent stacked at the right. The whole row is a button that opens the review sheet (only when scored) — no per-row `Review answers` pill.
- `EmptyState` for zero on-device attempts and for no matches (hint only in the no-match case).

## Verification it is actually done

1. Clear `ksb_exam_*` keys from `localStorage`, then run: check-in validation → start → answer one question → Next page (5 questions per page, header `Questions 6–10 of N`) → Prev (selection kept) → navigator jump (via the `Questions 1–5 of N` button; tile 27 lands on `Questions 26–30 of N`) → submit sheet → confirm → result → review sheet → results lookup (row tap) → resume row → retake → third-attempt block.
2. Copy the check-in and exam UI at 320px: the header (code + timer + Submit) and the two-button dock have the tightest widths.
3. If the exam shield covers the screen in the harness, enable focus emulation first (`cdp('Emulation.setFocusEmulationEnabled', enabled=True)` + `cdp('Page.bringToFront')`); `document.hasFocus()` is false in a background tab.
4. Check the empty level/semester (Level 300, Semester 2): chooser row reads `No quizzes yet`, list page shows `EmptyState` with `All levels`.
