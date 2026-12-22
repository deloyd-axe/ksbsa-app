# KSBSA Mobile — Design System & Handoff

Shared contract for the main-user mobile app (and the token source the admin desk imports). Tokens live in `src/design/tokens.css`. The app lives at `apps/consumer/web/` in the shared mobile workspace (siblings: `../../shared/` tokens/fonts/assets, `../../admin/` admin app); every path here is relative, never absolute.

> **Living document.** Every rule below was learned from the user's follow-ups on this build. The canonical, portable rule set (with examples and checklists) is `.agents/skills/ksbsa-mobile-app/SKILL.md` + `references/`. Whenever a new rule, correction, rejection or token is learned, update that skill **and** this file before calling a task done.

## Direction

- **Product.** A free library of KNUST School of Business lecture materials and past questions — sorted by level, semester and course — with timed practice quizzes built into the same app, a student account profile, and device-local downloads.
- **Character.** Calm, exact, academic. Nothing shouts; content carries the weight.
- **World.** Near-white paper, ink, one blue. Course codes are set like index tabs on a file folder.
- **Moments.** (1) The campaign card on Home and the full poster in About — the only saturated blue surfaces and the only photographic content. The portrait is bottom-anchored at 94% of the card (`96%` in the poster) so the whole head stays in frame; copy is vertically centred with the wordmark at Nunito Sans 900 and `max-width: min(210px, calc(100% - 108px))` so it never runs under the figure. (2) The course directory — a clean printed-index list of every course.
- **Signature.** Nunito Sans 800 blue course codes (`ACF 351`) on rows, headers and search results — the same display face as the wordmark. Never a decorative gradient or glow.

## Principles

- **Clean interfaces.** One purpose per screen; one primary (solid blue) action per view; hierarchy from type weight, size and whitespace; grouping from one grey panel shade. No duplicated chrome, metadata, facts per row, prompts, lead lines, eyebrows, how-to footers or FAQs that restate the UI. Tappable rows show a chevron/arrow and press feedback; icon-only buttons have `aria-label`; back returns to the previous page; state survives reloads; loading/empty/error are designed states.
- **Clean canvas.** Light canvas is near-white (`--paper #FDFDFC`; `--surface #FFFFFF`; stage `#EFEFEC`) — never cream, beige, warm grey or tinted paper. Dark canvas `--paper #0E1014` / `--surface #171A20` / stage `#07080B`. The single grey shade `--tile` (`#F6F7F9` light / `#171A20` dark) sits only behind `.sheet-card` panels and `.card` tiles, never as a page background. Rejected: blue `#C4DDF5` drop, grey/tinted canvases.
- **Less decorative colour + avoid icon colourisation.** Colour is a role: ~90–95% neutral. `--blue` solid = the one primary button per view + selected option; `--blue-tint` + `--blue-ink` = state/focus only (selected chip/segment/row/option, active tab, answered tile, focus ring, text selection); `--success`/`--danger` = marks and errors only; file-type logos and the poster are the only other coloured things. **Icons are ink** — allowed coloured icons: correct/wrong marks, active tab icon, selected option letter, `FileTypeIcon`, poster. Neutral controls (`.btn-secondary`, `.text-btn`, `.file-dl`, `.btn-circle`) = `--control-bg` + ink text/icons; feature banners sit on `--tile`. No tinted circle plates, blue-washed icons, gradients, glows, glass or rainbow avatars. Use the **real tokens** from this build (never a literal placeholder hex from a brief): `--blue #004AAD`/`#2F6FE0`, `--blue-tint #E7EFFA`/`#16233A`, `--tile #F6F7F9`/`#171A20`, `--paper #FDFDFC`/`#0E1014`.
- **Icons — one universal size and weight.** Every UI icon uses `ICON_SIZE = 20`, `ICON_STROKE = 2.2` (`src/lib/icons.ts`; stroke scaled to match the heavier UI type). Exceptions: tab bar (22px), large empty-state/shield illustrations (28px+ own size, same stroke), tiny glyph ticks inside fixed checkboxes, `DeviceStage` status bar, `FileTypeIcon` logos. Icon-only footer buttons use `.btn-circle` (48px, `padding: 0`, `flex-shrink: 0`) — `w-12 px-0` loses to `.btn`'s unlayered padding and flex shrinks the icon to ~8px.
- **Type — brand pairing, heavier.** Onest (variable 100–900) owns every UI surface; Nunito Sans (variable 200–1000) owns display: screen titles (27px/750, -0.025em), page section headings (20px/750), sheet titles (19px/700, -0.02em), course/lecturer titles, the campaign wordmark (900) and blue course codes (13px/800). Group headings inside content are Onest 17px/700 (-0.015em). Row titles 16px/650 (`.course-title`) / 15.5px/650 (`.file-title`); meta 13px/600; buttons 16px/700 (small 15px); inline actions 14px; chips/segmented 14px; inputs 16px/550; exam prompt 18px/600; option text 15.5px/550. `--muted` darkened to `#5C584F` light / `#A6A299` dark (≥ 6.6:1). Sentence case in all UI copy; uppercase belongs to the campaign poster alone. Both families are self-hosted variable WOFF2 files in `public/fonts/` (with OFL licences, `@font-face`, preload) — no Google Fonts, no third family.
- **Theme switching.** Tokens flip via `data-theme="light" | "dark" | "dark-b"` on `<html>`; with no attribute the app follows `prefers-color-scheme` using our own Light / Dark A. `ThemeProvider` (`src/lib/theme.tsx`) persists `ksbsa-mobile:theme` and reads `?theme=` on first load. **Four appearance modes** live in the inline Settings section of the Profile page: System (our own light + dark A), Light, Dark A (our own dark), Dark B (the admin desk's dark palette — muted `#96928A`, 16px panel radius, warm warn chips `#E4B36C` on `#2A2114`, critical `#FF8A80` on `#2C1A19`).
- **Shape — soft and rounded everywhere (rounded and soft edges applied universally).** Every button, chip, segmented track/item, `.text-btn` and search field is a full pill (`--radius-pill: 999px`); icon/download buttons and avatar are circles; inputs and filter cards `--radius-control: 16px`; cards, list panels and quiz options `--radius-card: 20px`; rows 16px; campaign card `--radius-hero: 28px`; poster 24px; sheets `--radius-sheet: 32px` top corners; toast 18px; skeletons 14px. No sharp corners on controls or surfaces; rows clip inside rounded panels.
- **Alignment, spacing, less-visible dividers.** One page gutter 20px (`px-5`) for headings, panels, section titles. Row inset `--row-x: 14px`, vertical padding 16px (row text at 34px from the screen edge); course rows ≥ 72px, file rows ≥ 76px; tap targets ≥ 44px. Content after a tab heading `mt-4`; sections `mt-6`; panels `mt-4`; chips/options gap 8px; card grids 12px; icon→text 12px rows / 10px options / 8px buttons. 4px spacing scale only (4/8/10/12/14/16/20/24/28/32). Left-align all functional text; centre only the signed-out prompt and `EmptyState`. **Dividers are barely visible:** light panels have no border and no row rules (`--divide`/`--card-border`/`--list-border` transparent; whitespace separates); hairline `--line` 5% ink only where truly needed; dark uses `--line` (10% ink) hairlines on `--surface`; exam question blocks use `--line-strong` (10%); inputs/chips/segments are borderless `--field` fills; rows never have borders and hover/press via ink mix over `--tile`.
- **Pills are controls only.** Static labels never get a pill background — quiz/course codes, percentages, the exam timer and counts are plain text (timer takes a tinted pill only at the 5-minute / 1-minute warnings). Active chips, segmented items and buttons keep their pill shape because they are interactive.
- **Buttons — blue only for the primary action.** Solid `--blue` with white text = `.btn-primary` only. Secondary/inline actions (`.btn-secondary`, `.text-btn`, lecturer profile, retake, reset, share/copy circles, `.file-dl`) use `--control-bg` (`color-mix(in srgb, var(--ink) 7%, var(--tile))` — `#E6E7E9` light, `#26292E` dark) with ink text/icons; hover/press `--control-bg-hover` / `--control-bg-press`. Bar icon buttons are 44px circles on `--field` with ink icons. `--blue-tint` is state-only.
- **Copy — say it once (no tautologies, fillers or eyebrows).** No lead line restating the title ("Timed, shuffled practice · 11 quizzes"), no "Choose a level" prompt above level rows, no eyebrow/kicker labels above headings, no how-to footer or FAQ restating the UI, no empty-state sentence repeating its title, no filler ("Oops", "Welcome back", "Ready to ace your exams?", "Simply", "Pro tip", "In a hurry?"), no instructional hints ("Tap a level to start"). Global facts (attempts, level) appear once where they apply. Buttons are verbs (`Open`, `Select`, `Done`, `Browse quizzes`, `Edit profile`, `Sign out`). Placeholders are examples; errors name the field and the fix. Full before→after table: `.agents/skills/ksbsa-mobile-app/references/design-system.md` §4.2.
- **Elevation.** Light is a near-white ground where `--tile` is the one background shade: every list panel (`sheet-card`) and grouping tile (quick cards, lecturer row, file facts, profile directory, quiz panels, banner) sits on it, 20px radius, no border, no row rules, `--row-x: 14px`. Filled fields (`--field`) carry inputs, chips and segmented tracks. Dark keeps surface steps and hairlines (`sheet-card` = `--surface #171A20` + `--line` dividers). Sheets use `--shadow-sheet`. No coloured glows or hue gradients.
- **List panels — one grey shade in light.** Library, Past Questions, Course, Search, Lecturer, Results and all quiz lists use the same `sheet-card divide-line` panel (light `--tile`, dark `--surface` + hairline border/dividers). Row hover/active is an ink mix over `--tile` (`4–6%`), because `--surface-2` equals `--tile` in light.
- **Motion.** `--ease-out: cubic-bezier(.23,1,.32,1)` for feedback/entrances; `--ease-drawer: cubic-bezier(.32,.72,0,1)` for sheets. 160ms controls, 200ms backdrop, 280ms sheet. Press = `scale(.97)`. Sheets dismiss on drag distance > 120px or velocity > 0.55 px/ms. Reduced-motion disables/shortens.

## Foundations

| Token | Light | Dark |
| --- | --- | --- |
| `--paper` (canvas) | `#FDFDFC` | `#0E1014` |
| `--surface` (sheets, bars) | `#FFFFFF` | `#171A20` |
| `--surface-2` / `--field` / `--tile` | `#F6F7F9` / `#F2F3F5` / `#F6F7F9` | `#1D2129` / `#1D2129` / `#171A20` |
| `--ink` / `--ink-2` / `--muted` | `#15171C` / `#3F3D38` / `#5C584F` | `#F3F1EA` / `#C9C5BA` / `#A6A299` |
| `--line` / `--line-strong` | `rgba(21,23,28,.05)` / `.10` | `rgba(243,241,234,.10)` / `.18` |
| `--blue` / `--blue-press` | `#004AAD` / `#003A88` | `#2F6FE0` / `#2559B8` |
| `--blue-tint` / `--blue-ink` | `#E7EFFA` / `#004AAD` | `#16233A` / `#7FB0FF` |
| `--danger` / `--success` | `#B3261E` / `#1F7A4D` | `#FF8A80` / `#6FD3A0` |
| `--stage` (around the frame) | `#EFEFEC` | `#07080B` |
| `--control-bg` (-hover / -press) | `color-mix(in srgb, var(--ink) 7% / 10% / 14%, var(--tile))` | same formulas resolve per theme |
| Grouping tokens | `--list-bg: var(--tile)`, `--list-border: transparent`, `--divide: transparent`, `--card-border: transparent`, `--list-radius: 20px`, `--row-x: 14px` | `--list-bg: var(--surface)`, `--list-border: var(--line)`, `--divide: var(--line)`, `--card-border: var(--line)`, same radius/`--row-x` |

## Components

| Component | Notes |
| --- | --- |
| `DeviceStage` + `StatusBar` + `HomeIndicator` | Desktop-only presentation inside `public/device/frame.png`; 393 × 852 logical viewport. `framedOffsets` = `--safe-top: 64px`, `--safe-bottom: 20px`. |
| `AppShell` + `TabBar` | Four tabs: Home (`/`), Library (`/library`), Quizzes (`/quizzes`), Profile (`/profile`). Past Questions has no tab — Home's quick card serves `/past-questions` (stays in the shell, no active tab). Active tab = tinted icon pill + blue + bold label; label `clamp(10px, 2.8vw, 11px)` weight 600; `.tab-bar` grid `repeat(4, 1fr)`, padding `6px 8px calc(6px + var(--safe-bottom))`; 56px icon pill, icons 22px at `ICON_STROKE`. Translucent paper, top hairline, upward ambient shadow. |
| `TopBar` | Pushed screens: 44px filled-circle back button, centred 16px 700 title, 44px filled-circle right slot, same 58px height as the Home bar. Back goes to the previous page (`navigate(-1)` when `history.state.idx > 0`) and falls back to `backTo` only on deep links. |
| Home bar | 58px + safe area. Transparent KSB horizontal logo (26px) directly on the ground — no plate; dark mode applies `--logo-filter: brightness(0) invert(1)`. One 44px `--field` circle on the right (Search); the account lives in the Profile tab. |
| `Sheet` | Bottom sheet used by File, Filter, Account, Submit and Review sheets. Drag-to-dismiss grabber, backdrop tap, Escape, focus handoff, `aria-modal`; rendered inline inside `.app-root` (never portalled). |
| `FileRow` | 36px file-type badge, 2-line title clamp, one meta line, 40px `.file-dl` download circle (`--control-bg`, ink icon). Selection mode swaps the button for a 22px checkbox and tints the row `data-selected`. |
| `CourseRow` | Nunito Sans blue code + Onest title on one baseline, lecturer meta line, right-side file count + chevron. `No files` when the course is empty. |
| `CourseDirectory` | Semester sections, level-300 scope grouping, specialization chips, skeletons and retry state. |
| `FileSheet` | Details + primary Download + `.btn.btn-secondary.btn-circle` Share (`navigator.share`) / Copy link (ink icons at `ICON_SIZE`). |
| `FilterSheet` | Level, Semester, Category, File type as selectable option cards (48px, 16px radius, selected = blue-tint + blue border + check); live "Show N files"; Reset. |
| `SignInPage` (`/sign-in`) + `CompleteSignup` | Public gate: flat `#004AAD` three-slide editorial deck (portrait / student / archive) over the surface panel (`Welcome` badge, `Sign up to KSBSA` ⇄ `Sign in to KSBSA`, blue Google pill, switch line, `Need help? Contact`). Onboarding (`ONE LAST STEP`) shows only for a Google account with no saved profile; signing out keeps the profile by `sub` so returning users skip it. Full name editable in onboarding and Edit profile. `RequireAuth` wraps every route except `/sign-in`; the website stays open without an account. |
| `ProfilePage` (`/profile`) | Tab page inside `AppShell` (no back bar). **Identity tile** (`sheet-card p-5`: 80px avatar photo/initials with camera badge + hidden file input, name, email, `Level · reference`, full-width `Edit profile`) → **results panel** (`My results` → `/quizzes/results` + Attempts/Quizzes/Average stats from stored submissions, or `No attempts yet.` + `Browse quizzes`) → **Settings** (`ProfileSettings`) → **About** row → `Sign out` (confirm sheet). Signed out: User icon tile, "You're signed out", `Sign in` / `Create account`, same Settings + About row. |
| `AccountSheet` | Edit profile / Sign in / Create account: full name, email, level segmented, optional reference; validates on submit; saves local profile; `Remove photo` in edit mode; preserves the photo when text fields are saved. |
| `ProfileSettings` | Inline Settings on the Profile page: one grey panel stacking **Appearance** (System / Light / Dark A / Dark B segmented) over **Download folder** (`Choose`/`Change`, `Use browser default` link, platform hint, error line); shown signed in and signed out. |
| `avatar.ts` | Centre-crops uploads to 256×256 JPEG data URL (white fill, 20MB cap, `image/*`), stored as `profile.photo`. |
| `AboutPage` (`/profile/about`) | Campaign poster at top, portal description, Contact row (ink Mail icon, email, external arrow), Gar AI Labs credit, version. Home campaign card opens this. |
| `SelectionDock` | Contextual bar above the tab bar during selection: count, size, ZIP progress, Download ZIP, close X (`z-index: 40`). |
| `Toast` | Ink pill above the tab bar, auto-dismiss 2.6s, success/error tone (`z-index: 90`). |
| `QuizzesPage` (`/quizzes`) | Tab screen. Resume row when an attempt is running; `Level 100` / `Level 200` / `Level 300` index rows in `sheet-card divide-line` (count + chevron; empty levels read `No quizzes yet`); `Results` pill → `/quizzes/results`. No lead line or prompt. |
| `QuizSemestersPage` (`/quizzes/:level`) | Pushed. Level as `screen-title`, then `Semester 1` / `Semester 2` index rows with counts (`No quizzes yet` when empty). |
| `QuizListPage` (`/quizzes/:level/:semester`) | Pushed. Semester `screen-title` + muted count, `sheet-card divide-line` list of `QuizRow`s; `EmptyState` with `All levels`; no semester chips. |
| `QuizRow` | Library row classes: blue code inline with title, one meta line `N questions · duration`, chevron. |
| `QuizPage` (`/quiz/:slug`) | One route, four states: check-in (code + title + one meta line `N questions · duration · attempts`, plain rules list, prefilled name + reference, consent checkbox, sticky `Start quiz`), active exam, submitted result (large plain score + %, unboxed facts, `Review answers` / `Retake quiz` / `Results`), expired at 00:00. Attempt limit enforced before starting and on retake. |
| `ExamWorkspace` | Header: plain blue code, countdown (pill only at warn/critical), `Submit`. Progress row: `Questions 1–5 of N` opener (grid icon) + `n answered` + thin bar (`pageEnd / total`). **5 questions per page** separated by hairlines; lettered option cards; dock `Prev` / `Next` by page (`Finish` on last page); grid sheet jump lands on the containing page; scroll resets on page change; submit sheet; shield overlay + watermark; no mid-quiz disclosure. |
| `AnswerReview` | Result + Results lookup review sheet: All / Wrong / Correct / Skipped filter chips; shows shuffled option order with green Correct / red Your answer. |
| `ResultsPage` (`/quizzes/results`) | Lookup by name / reference / `KSB-…` receipt; on-device attempts as index rows (code + title, meta, receipt, score + % at right; row opens the review sheet); `EmptyState` for none / no matches. |

## Screen audit — what changed from the website

| Area | Old mobile web | Mobile app |
| --- | --- | --- |
| Navigation | Two headers on Home, Admin and Quiz Portal links repeated on public pages, footer links again | One 4-tab bar (Home, Library, Quizzes, Profile), 44px targets, no Admin anywhere; quizzes in-app; Past Questions opens from Home; every back button returns to the previous page (parent route only on deep links) |
| Home | Full-screen poster pushed the directory below the fold; "HOW TO USE" steps and FAQ restated obvious UI | Campaign card as one bright moment (head fully visible, bottom-cropped portrait, wordmark 900-weight centred), real search field → `/search?q=`, quick cards (Past questions, Quizzes), level control, course directory in the first scroll; guide/FAQ removed |
| Directory | Uppercase 900-weight rows, 15px meta, three row implementations | One `CourseRow` in a grey `sheet-card` panel; blue display codes, 16px titles, 13px meta |
| Library | Six inline filter controls, level links duplicating filters, "Upload in Admin" in empty state | Search + filter sheet with live count, filter chips, clear-filters empty state, selection mode + ZIP dock |
| Files | Solid blue Download on every row; files only opened by the tiny link | Quiet row opens a details sheet; 40px neutral download circle; Share and Copy link circles in neutral shade with ink icons |
| Course | Desktop two-column dossier squeezed on phone; "Timed Quiz Portal" duplicated; code + level/semester repeated under the bold code | Single column; title directly under the top bar, level + semester on the lecturer/department line; grouped materials; download-all dock in the thumb zone; lecturer row links to profile |
| Past Questions | Header button, list, no filters beyond level/semester selects | In-app timed quizzes card on `--tile` at top, level chips, conditional semester row, search, papers list, contact line for missing papers |
| Quizzes | Separate quiz website opened in a new tab | Same rules and data inside the app: Quizzes tab → level → semester → quiz list → check-in → **5-per-page exam** with question grid, submit sheet and integrity shield → result + answer review; Results lookup; retake until attempt limit |
| Closing / credits | 100vh poster + contact footer with placeholder WhatsApp number (`+233 24 000 0000`) and duplicated links | Poster lives on About (`/profile/about`); About is a directory item on Profile; placeholder removed; real email + one credit line; Version 1.0 |
| Colour & contrast | `#2ea8ff` sky accents and mixed grays; no dark mode | Near-white canvas, one grey tile shade, one blue accent used as primary/state, ink icons, verified dark theme via tokens |

## Screen tracker (main user)

| Screen | Status |
| --- | --- |
| Home | Implemented · reviewed at 320/393/1280 |
| Library + Filter sheet + File sheet + Selection/ZIP | Implemented · reviewed at 320/393/1280 |
| Past Questions (via Home) | Implemented · reviewed at 393/1280 |
| Search (empty, results, recent) | Implemented · reviewed at 393 |
| Course detail + download-all dock | Implemented · reviewed at 393/768/1280 |
| Lecturer profile | Implemented · reviewed at 393 |
| Profile (signed-in/out), About, account sheet, photo upload, stats | Implemented · reviewed at 393 light/dark |
| Quizzes tab (level choice) | Implemented · reviewed at 320/393 dark + light |
| Quiz semester choice + filtered quiz list (incl. empty state) | Implemented · reviewed at 393 light |
| Quiz check-in, 5-per-page exam workspace, result, answer review | Implemented · reviewed at 393 dark + light; paging flow tested |
| Results lookup | Implemented · reviewed at 393 |

Reference captures (393 × 852, light): `docs/screens/01-home.png`, `02-library.png`,
`03-file-sheet.png`, `04-past-questions.png`, `05-course.png`, `06-lecturer.png`,
`07-quizzes.png`, `08-quiz-semesters.png`, `09-quiz-list.png`, `10-quiz-checkin.png`,
`11-quiz-exam.png`, `12-quiz-result.png`, `13-quiz-review.png`, `14-quiz-results.png`,
`15-profile.png`, `16-about.png`, `18-profile-edit.png`, `19-profile-signed-out.png`, `20-profile-photo.png`, `21-profile-stats.png`, `15-profile-dark-b.png` (Dark B appearance mode).

## Quizzes module

- **Source.** `src/quiz/data/*` and `src/quiz/types/exam.ts` copied from `ksbsa-exam portal/src` (11 quizzes: 5 at Level 100, 6 at Level 200; 140-question Business in Ghana, 60-question banks for the rest). Course `title` strings kept verbatim for submission records; the UI shows `quizDisplay()` (plain blue code + title-cased name, e.g. `BSBA 151` · `Business in Ghana`).
- **Browsing flow.** `/quizzes` = level choice (Level 100 / Level 200 / Level 300 — always listed) → `/quizzes/:level` = semester choice with counts → `/quizzes/:level/:semester` = plain `QuizRow` index list (no semester chips) with an empty state. Each quiz carries `semester: 'sem-1' | 'sem-2'` in `courses.ts`; current values follow the resource portal records (all `sem-1`), so Semester 2 and Level 300 show the empty state rather than invented quizzes. Reassigning is a one-line change in `courses.ts`.
- **Behaviour (unchanged from the quiz portal).** Shuffled questions and options per attempt, wall-clock deadline, 2 attempts per student per quiz, timer locks at 00:00 with no late submission, no mid-quiz disclosure, `shieldCount` logged on each integrity event, receipt ID `KSB-XXXX-XXXXX-XXX`. Exam paginates 5 questions per page (`QUESTIONS_PER_PAGE = 5`).
- **Local profile (placeholder until sign-in lands).** `src/lib/profile.ts` stores `ksbsa-mobile:profile` (`fullName`, `email`, `level`, `indexNumber`, optional `photo`) and a `ksbsa-mobile:signed-out` flag. Settings (appearance, download folder) live inline on Profile — `/profile/settings` redirects to `/profile`. Fresh installs show the preview account (`DEMO_PROFILE`: Kwame Mensah). Sign out shows the signed-out view; Edit profile / Sign in / Create account save locally; quiz check-in prefills name and reference from it. Swap the functions in `profile.ts` for real auth calls when accounts go live.
- **Storage.** Sessions/submissions in `localStorage` (`ksb_exam_session_v1:<slug>`, `ksb_exam_submissions_v1`, `ksb_exam_config_v1`). With `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` (or `…_ANON_KEY`) configs are fetched and submissions mirrored; otherwise the result shows "Saved on this device." See `.env.example`.
- **Integrity.** `src/quiz/lib/examProtection.ts` ported as-is: DOM blackout on visibility/blur/pagehide/freeze/beforeprint/focus loss, blocked copy/cut/paste/context-menu/selection/drag and capture shortcuts, 3-finger touch interception, shield overlay with `Resume quiz`.
- **Mobile redesign choices.** Poster on About; account profile is the Profile tab; Home campaign card opens About. Lists are index rows in shared grey panels. No semester chip row. Check-in drops stat/rule tiles for one meta line + plain rules. Exam = 5 per page, dock Prev/Next by page. Result = large plain score + unboxed facts. Results lookup rows open the review sheet directly.

## Downloads folder

The Profile page's Settings section exposes a **Download folder** row driven by `src/lib/downloadFolder.ts`. Web (Chromium desktop) uses `showDirectoryPicker`; the handle is kept in IndexedDB (`ksbsa-mobile` → `handles` → `download-folder`) and the name in `localStorage` (`ksbsa-mobile:download-folder`). Single files and ZIP archives are written through `ensureWritableFolder()` (called at click start) / `writeBlobToFolder()`; any failure falls back to the normal browser download. Without a picker (Chrome Android, Safari iOS, Firefox/Safari desktop) the row shows `Device downloads` and a platform note instead of a Choose button. Native shells hook in through `window.KSBSAStorage` (`pickDownloadFolder`, `saveFile`, `clearDownloadFolder`) — Android SAF and iOS `UIDocumentPickerViewController` steps in `docs/download-folder.md`.

## Sharing with the admin desk

- Copy or import `src/design/tokens.css` and the base rules from `src/index.css`; do not fork palette values. (Only the student app keeps blue course codes — see `colour-roles.md`.)
- Reuse: `Sheet` (grabber, drag dismiss, focus/Escape), `ToastProvider`, `TopBar`, `FileTypeIcon`, `EmptyState`, `SelectionDock` and the `.btn`, `.card`, `.sheet-card`, `.chip`, `.segmented`, `.search-field` classes.
- Admin desk uses its own shell and left rail; the public `TabBar` is user-facing only.
- Keep the phone-frame presentation pattern (`DeviceStage`) if the admin screens are demonstrated inside the supplied frame; otherwise run full-screen at ≤ 480px.
- Copy rules: sentence case, no exclamation marks, no admin links on user screens, no invented numbers, no tautologies/eyebrows/fillers.
