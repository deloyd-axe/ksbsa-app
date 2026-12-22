# KSBSA Mobile — Routes, Data and Screen Rules

## 1. Route map (`src/App.tsx`)

| Route | Shell | Screen | Notes |
| --- | --- | --- | --- |
| `/sign-in` | none (public) | **Sign in** | The only public route — the Google gate. Flat `#004AAD` three-slide editorial deck (portrait / student / archive, 4800ms auto-advance, dots) over the surface panel: `Welcome` badge, `Sign up to KSBSA` ⇄ `Sign in to KSBSA`, blue Google pill, `Already have an account? Sign in` ⇄ `New to KSBSA? Sign up`, `Need help? Contact`. Signed-in visits bounce to `from` or `/`. |
| `/` | `AppShell` | **Home** | Campaign card (opens `/profile/about`), search field → `/search?q=`, Past Questions + Quizzes quick cards, level segmented control, course directory. |
| `/library` | `AppShell` | **Library** | Search field, 48px filter circle (active-filter count badge), category chips, file list panel, multi-select + ZIP dock. |
| `/quizzes` | `AppShell` | **Quizzes** (lazy) | Resume row when an attempt is active; level chooser Level 100 / Level 200 / Level 300 with counts (`No quizzes yet`). |
| `/past-questions` | `AppShell` (no tab) | **Past Questions** | Reached from the Home quick card. Timed-quizzes card on a `--tile` panel (`Open` primary → `/quizzes`), level chips, conditional semester row, search field, papers list, contact line for missing papers. |
| `/profile` | `AppShell` | **Profile** (Profile tab) | Account page: identity tile (photo/Google photo/initials + camera badge), results panel, inline Settings, About row, Sign out confirm. No `TopBar`. No signed-out state — the gate handles that. |
| `/profile/about` | pushed | **About** | Campaign poster at top, portal description, Contact row (`ksbsa.vp@gmail.com`), Gar AI Labs credit, version. |
| `/profile/settings` | — | redirect | `<Navigate to="/profile" replace />` (settings live inline on Profile). |
| `/search` | pushed | **Search** | Own back circle (history-aware) + search field; Browse by level tiles, recent searches (chips), course results list, file results list. |
| `/course/:slug` | pushed (`TopBar`) | **Course** | Department + `Level · Semester` meta on the lecturer line (no repeated code line), lecturer link row / fallback tile, grouped materials by category, past questions group, bottom `Download all N files (.zip)` dock. |
| `/lecturers/:id` | pushed (`TopBar`) | **Lecturer** | Profile header, bio, specialisation meta, research areas, KNUST staff profile external link, courses list panel. |
| `/quizzes/results` | pushed | **Results** (lazy) | Lookup field (`Name, reference or receipt ID`) + `Check`; result rows open the review sheet; empty states. |
| `/quizzes/:level` | pushed | **Semester chooser** (lazy) | `Semester 1` / `Semester 2` rows with counts. |
| `/quizzes/:level/:semester` | pushed | **Quiz list** (lazy) | Filtered `QuizRow` panel; `EmptyState` with `All levels` shortcut; no semester chip row. |
| `/quiz/:slug` | pushed | **Quiz** (lazy) | Four states: check-in, active exam, submitted result, expired. |
| `*` | — | redirect | `/` |

**Tab bar** (`TabBar.tsx`): exactly four tabs — `Home (/)`, `Library (/library)`, `Quizzes (/quizzes)`, `Profile (/profile)` — icons: `House`, `LibraryBig`, `ListChecks`, `UserRound`, `size={22}`, `strokeWidth={ICON_STROKE}`. `.tab-bar` grid is `repeat(4, 1fr)`, padding `6px 8px calc(6px + var(--safe-bottom))`, label `clamp(10px, 2.8vw, 11px)` weight 600 with ellipsis. Active tab gets tinted icon pill + blue icon/label + bold. There is **no** Past Questions tab — Home serves Past Questions. There is **no** `/admin` route or admin link anywhere.

**Back navigation**: every pushed screen uses `TopBar` (44px filled circle back, centred 16px/700 title, optional right slot). `goBack()` reads `(window.history.state as { idx?: number } | null)?.idx ?? 0`; if `idx > 0` → `navigate(-1)` (previous page), else `navigate(backTo ?? '/', { replace: true })` as the deep-link fallback. SearchPage's own back button applies the same guard. Never hard-code a back destination.

**Tab pages** use `<div className="page">` → heading block `<div className="px-5" style={{ paddingTop: 'calc(var(--safe-top) + 10px)' }}><h1 className="screen-title">…</h1></div>` → `<div className="page-scroll page-enter mt-4">` → content `px-5 pb-6`. Pushed pages add `TopBar` above the `.page-scroll`.

## 2. Data layer (`src/lib/api.ts`, `src/lib/types.ts`)

- Live source: `https://ksbsamaterials.vercel.app` (same Cloudflare Worker as the website). Dev server proxies `/api` and `/coursematerial`; override with `VITE_API_ORIGIN`; builds can set `VITE_API_BASE` (empty = same origin).
- Endpoints: `GET /api/courses` (44 courses at time of writing), `GET /api/resources` (62 files incl. past questions), `GET /api/lecturers/:id` for lecturer profiles.
- Module-level promise cache keyed by request (`courses`, `resources`, `course:…`, `lecturer:…`) so back navigation is instant; failed loads are dropped from the cache so retry works.
- Normalise relative `downloadUrl` / `photoUrl` against `API_BASE`.
- Every list has loading (static `--field` skeleton rows), empty and error (message + retry) states. Never fabricate counts, names or quotes.
- Course/level/semester taxonomy comes from `/api/courses` (`LEVELS`: level-100/200/300, `SEMESTERS`: sem-1/sem-2, `SPECIALIZATIONS`, `MATERIAL_CATEGORIES`).

Downloads:
- Single file: hidden `<a download>` click (or the configured folder — see `downloads-accounts.md`); toast `Download started`.
- Bulk ZIP: `fflate` `zipSync` with `{ level: 0 }` (STORE — files are already compressed); 4px progress track in the selection dock; failures reported as "N of M files couldn't be fetched"; toast `File ready` / `N files zipped` / `Saved to <folder>`.
- Clipboard: async API with hidden-textarea `execCommand` fallback. Share: `navigator.share` only when present.

## 3. Screen rules

### Home (`HomePage.tsx`)
1. Home bar: transparent KSB horizontal logo (26px, colour-to-alpha PNG, no plate) left; one 44px `--field` circle with `Search` right. (Account is the Profile tab — no avatar button in the header.)
2. Campaign card (`CampaignCard`) — bottom-anchored portrait (no clipped head), vertically centred 900-weight wordmark; taps through to `/profile/about`.
3. Real search field (`<form role="search">` + `<input type="search">`, placeholder `Search courses, files, past questions`) submitting to `/search?q=…`; trailing blue arrow button only while non-empty.
4. Quick cards grid (2 columns): `Past questions` → `/past-questions`, `Quizzes` → `/quizzes` (`.card` tiles on `--tile`; ink icon, title, one-line meta).
5. Level segmented control (Level 100/200/300) filtering the course directory below.
6. Course directory panel (`.sheet-card.divide-line`) of `CourseRow`: blue display code + title on one baseline, lecturer meta line, right side file count + chevron; `No files` when both counts are zero.

### Library (`LibraryPage.tsx`)
- Header: `screen-title "Library"` + `Select`/`Done` `.text-btn` when there are files.
- Search field + 48px filter circle (`--field`, header icon, blue count badge when filters active) opening `FilterSheet` (level/semester/category option cards, live `Show N files`, Reset).
- Category chips row (`.chip[aria-pressed]`), active chip = blue-tint state.
- File rows (`FileRow`): 36px `FileTypeIcon`, 2-line title, meta `code · year · category · size`, 40px `.file-dl` circular download button (neutral `--control-bg`, ink `Download` 20px). Selection mode swaps the download button for a 22px circle checkbox, marks the row `data-selected="true"` (blue-tint), and shows `SelectionDock` above the tab bar (count, size, progress, `Download ZIP`, close X).
- Row opens `FileSheet`: file-type icon + title, course, borderless `bg-tile` facts grid + footer actions: primary `Download`, `.btn.btn-secondary.btn-circle` Share (if supported) and Copy link.

### Past Questions (`PastQuestionsPage.tsx`)
- Header `screen-title "Past Questions"` + `Select`/`Done`.
- Timed-quizzes banner on `--tile` (ink `Timer` icon, "Quizzes" title, `Open` primary → `/quizzes`). **Not blue-tint.**
- Level chips, conditional semester row (only when a level is chosen), search field (`Course or year`).
- Papers list panel (`.sheet-card.divide-line`) of `FileRow`s; empty state; contact line for missing papers uses real email.

### Search (`SearchPage.tsx`)
- Back circle + search field in a row (no TopBar). Reads `?q=` into state; autofocusses input.
- Empty query: `Browse by level` tiles (`.card` 2-up) + `Recent searches` chips (stored locally).
- With query: `Courses` results panel + `Files` results panel (`sheet-card divide-line`), clear buttons on empty query, links to `/library` when no file results.

### Course (`CoursePage.tsx`)
- `TopBar` title "Course" (back = previous page).
- Department + `Level · Semester` meta join on the lecturer line under the title; do **not** repeat the course code line (the code is already bold at the top).
- Lecturer row: round photo (or fallback tile when no lecturer) → `LecturerPage`; tapping gives the page; chevron at right.
- Materials grouped by category headings; each group a `sheet-card divide-line` of `FileRow`s.
- Bottom dock: `Download all N files (.zip)` primary; single-file download also available in each `FileSheet`.

### Lecturer (`LecturerPage.tsx`)
- `TopBar` "Lecturer"; profile photo/initials tile, name (display), specialisation meta line, bio, research areas, external `KNUST staff profile` row, courses list panel of `CourseRow`s.

### Quizzes
See `quiz-module.md` for the full module rules: level → semester → list drill-down, check-in briefing, **5 questions per page exam**, result, review, results lookup, lazy chunks, storage keys.

Summary of the exam screen (`ExamWorkspace.tsx`):
- Header: plain blue code (`display.code`), countdown (`Clock` + `mm:ss`, `role="timer"`, tinted pill only at ≤5 min amber / ≤1 min red+blink) + `Submit` primary.
- Progress row: opener button `Questions 1–5 of N` (or `Question 1 of 1`) + `LayoutGrid` icon → question-grid sheet; `n answered` right; track width `pageEnd / total`.
- Page: 5 question sections separated by `border-t border-[var(--line-strong)]`; prompt 18px/600 with blue display number; compact option cards (52px min, 12×14, radius 16) with A–E letter discs mapped to `session.optionOrders[questionId]`; selected = blue-tint + blue border + blue letter disc.
- Dock: `Prev` (neutral, disabled on first page) and `Next` (primary) / `Finish` (primary on last page, opens submit sheet). Moving lands on `pageStart ± 5` / `pageEnd`.
- Grid sheet: 5-column `nav-tile` grid; `current` = focus index, `answered` = tint, `unanswered` = field; tapping sets `currentPage = i` (lands on that question's page); footer `Submit quiz`.
- Submit sheet: stat tiles (answered, time left), amber note + `Go to question N` when unanswered, `Keep working` / `Submit`.
- Result: plain blue code + `Attempt n of N`, title, large plain score with `/ total` and blue %, unboxed facts `<dl>` (Name, Reference, Answered, Time taken, Receipt ID blue span), `Saved on this device.` when Supabase unconfigured, `Review answers` primary / `Retake quiz (attempt n of N)` secondary / `Results` secondary.
- Review: sheet listing questions with green/red status marks (`Check`/`X`/`Minus` glyphs), chosen option and correct option.
- Results lookup: field + `Check`; rows open the review sheet; `EmptyState` for none/no matches.

### Profile (`ProfilePage.tsx` + `AccountSheet.tsx` + `ProfileSettings.tsx`)
See `downloads-accounts.md` for the account store, avatar upload and settings. Layout rules:
1. Heading `screen-title "Profile"` (tab page inside `AppShell`, no back bar).
2. **Identity tile** (`sheet-card p-5`): 80px avatar button (`aria-label="Change profile photo"`; photo `<img>` or initials on `--control-bg` circle) with a 28px camera badge (`bg-surface`, hairline, ink `Camera` 20px) at bottom-right opening a hidden `<input type="file" accept="image/*">`; name 22px display bold, email 13px `ink-2`, `Level · reference` 12px muted tabular; full-width `Edit profile` `.btn.btn-secondary.btn-block`.
3. **Results panel** (`sheet-card divide-line`): `My results` row → `/quizzes/results`; then either a 3-column stats strip from stored submissions (`Attempts`, `Quizzes`, `Average %`, 20px display extrabold values, 12.5px muted labels) or `No attempts yet.` + `Browse quizzes` `.btn-secondary.btn-sm`.
4. **Settings** (`ProfileSettings`): `section-title "Settings"` + one `sheet-card divide-line`: **Appearance** (label + `.segmented` System / Light / Dark A / Dark B) over **Download folder** (label, folder name or `Browser default` / `Device downloads`, `Choose`/`Change` `.btn-secondary.btn-sm` when a picker exists). `Use browser default` underlined link when a folder is set; hint line below; error line.
5. **About** row (`sheet-card divide-line`, course-row → `/profile/about`).
6. **Sign out** `.btn.btn-secondary.btn-block` → confirm `Sheet` ("Sign out?" – what is removed, quiz results stay).
7. **Signed-out / gated states** live outside the page: `RequireAuth` redirects to `SignInPage` (`/sign-in`) when there is no Google session, and renders `CompleteSignup` (`ONE LAST STEP` onboarding) only when the session has no profile for its Google `sub` yet. Signing out keeps the profile, so a returning account skips onboarding. Layout/copy for both: `downloads-accounts.md` §1.

### About (`AboutPage.tsx`)
- `TopBar` "About" (back = previous page, falls back `/profile`).
- Poster (`CampaignPoster`) first; description paragraph; `sheet-card divide-line`: `Contact` row (ink `Mail` icon, email, `ArrowUpRight` external arrow) + `Gar AI Labs` row ("Built by Ewoke Lenny Bryan", external link); centred `Version 1.0` muted line.

## 4. Empty / error / loading copy (canonical strings)

- Library: `No files match these filters.` / `Couldn't load files.` + Retry.
- Past questions: `No past questions for this course yet.`, contact line for missing papers.
- Quizzes: `No quizzes yet` (chooser row), `No quizzes yet` + `All levels` (empty list), `No attempts yet.` (profile stats + results).
- Search: `No results for "…"`, `No courses match "…"`, `No files match "…"`.
- Course: `No materials uploaded yet.`, `Couldn't load this course.` + Retry.
- Auth: `Welcome`, `Sign up to KSBSA` / `Sign in to KSBSA`, `Sign up with Google` / `Sign in with Google`, `Already have an account?` `Sign in` / `New to KSBSA?` `Sign up`, `Need help?` `Contact`; onboarding `Welcome`, `One last step`, `Full name`, `Level`, `Reference number (optional)`, `Create account`, `Use another Google account`.
- Account: `Use 5–15 letters or digits, or leave blank.`, `From your Google account.`, `Saved on this device.`
- Toast: `Download started`, `File ready`, `N files zipped`, `Saved to <folder>`, `Profile updated`, `Photo removed`, `Account created`, `Signed in`, `Signed out`, `N of M files couldn't be fetched`.
