---
name: ksbsa-mobile-app
description: "Build or extend the KSBSA Resource Portal main-user mobile app: clean interfaces, colour/icon rules, tokens, Google auth gate, profile, quizzes, downloads."
version: 2.7.2
license: MIT
metadata:
  tags: [mobile, react, vite, tailwind, design-system, ksbsa, clean-ui, icon-system, copy-rules, quiz, downloads]
  applies_to: "apps/consumer/web (standalone app root; all paths relative)"
---

# KSBSA Resource Portal — Mobile App Skill

The student-facing mobile app for the KSBSA Resource Portal (KNUST School of Business): lecture materials, past questions, timed practice quizzes, a student account profile and downloads. It is a standalone Vite + React 19 + TypeScript + Tailwind v4 app whose root is this folder (`apps/consumer/web/` inside the shared KSBSA mobile workspace; every path in these rules is relative to the app root, so the folder can be renamed or moved freely).

This file is **self-contained and portable**. Everything learned while building the app lives here and in `references/` beside it, inside the project itself — nothing depends on a particular assistant or chat session. Export the `mobile/` folder (including `.agents/`) and any agent can rebuild or extend the UI with the same results.

> **These files are living rules.** Read the "Living rules — compulsory update protocol" section below before finishing any task.

## When to use

- You are asked to change, extend or redesign any screen of this app (the folder containing this skill's `.agents/`).
- You need to build a similar mobile-first app UI for another product from scratch using these rules.
- You need to audit whether a change respects the app's design rules (canvas, colour, icons, type, copy, shape, spacing, navigation, profile, quizzes, downloads).

Not for: the admin desk app in the sibling `../../admin/` folder (separate surface, its own `../admin/RULES.md` — reference only, never edit from a main-app task), or the web portal / Cloudflare Worker in the sibling `ksbsa-resource portal/` repo.

## Hard constraints

1. **Standalone app folder only.** All app work happens in this folder (the app root, `apps/consumer/web/` in the workspace) — its own `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `public/`, `src/`, `.agents/`. Never retrofit or edit the web portal `src/`, `worker/`, or the sibling `../../admin/` app from a main-app task.
2. **Main-user surface only.** No `/admin` route, no admin links, no desk chrome anywhere a student can see.
3. **Real data only.** Read `https://ksbsamaterials.vercel.app` (`/api/courses`, `/api/resources`, `/api/lecturers/:id`). Loading, empty and error-with-retry states on every list. Never invent counts, names, quotes or semester assignments.
4. **Quizzes live inside the app.** No redirects/iframes to the old quiz portal. The quiz module is copied into `src/quiz/` and lazy-loaded.
5. **Brand moments stay.** The campaign poster/portrait and logo are content, not slop — keep them (poster on Home card and About; logo in the Home bar). Remove duplicate nav, placeholder contacts and how-to copy around them.
6. **Compulsory account in the mobile app only.** The app is gated by Google sign-in (`/sign-in` is the only public route; every other route sits behind `RequireAuth`; brand-new Google accounts finish `CompleteSignup` first). The **website stays open** without an account — never add this gate to the web portal. Sign-in uses Google Identity Services with `VITE_GOOGLE_CLIENT_ID`; the client secret never enters the app bundle.
7. **Every design rule below is binding.** When the user says "unslop it", "clean it", "less decorative", "make it feel full", "heavier type", these rules are the definition of done.

## Shared workspace and relative paths

Never hard-code absolute drive paths (e.g. `C:\...`) or agent-only locations in these files, docs or code — a rename, a move or a different machine must never break a reference. Use relative paths only:

- **App root** (this folder): `./` — `src/`, `public/`, `docs/`, `DESIGN.md`, `README.md`, `AGENTS.md`, `package.json`, and this skill at `.agents/skills/ksbsa-mobile-app/`.
- **Shared mobile workspace** (sibling folders of the app root; read-only for this app): `../../shared/` — tokens snapshot, fonts, brand assets, phone frame, icon sprite; `../../admin/` — the admin app and its `RULES.md`.
- **Universal copy of this skill** (for any future project): `../../.agents/skills/ksbsa-mobile-app/` from the app root. Keep it identical to the local copy.
- **Skill-relative paths:** references live beside this file (`references/<name>.md`); app docs from here are `../../../DESIGN.md`, `../../../README.md`, `../../../docs/download-folder.md`; the shared folder from here is `../../../../shared/`.
- **Quiz data origin:** the sibling `ksbsa-exam portal/` repo (read-only reference); copied into `src/quiz/data/`.

## Living rules — compulsory update protocol

The files in `.agents/skills/ksbsa-mobile-app/` (this `SKILL.md` + `references/`), plus `DESIGN.md` and `README.md`, are the app's persistent memory. **Updating them is part of the task, not an optional extra.**

**The six themes were examples, not the list.** Icon colourisation, clean canvas, real tokens, rounded edges, tautologies/fillers/eyebrows and alignment/spacing/dividers are the *kinds* of things that must be captured — but the same applies to **every smallest detail**: a label, a placeholder, a toast string, a padding number, a radius, a threshold, an easing, a z-index, a storage key, a truncation rule. If the user notices it (or you decide it), it gets written down. Nothing is too small to record.

**Trigger — write it down as soon as any of these happens:**
- the user corrects a design/UX/copy decision, rejects something you shipped, or states a new preference or rule — even in passing ("that heading feels big", "use the grey here", "from now on…", "apply everywhere", "too light", "too decorative", "remove…");
- you learn or change a token, colour role, radius, spacing value, icon/type rule, component pattern, threshold, easing, z-index, sample/key name or component pattern;
- you fix a bug or discover a pitfall (CSS precedence, harness quirk, shrink bug, storage edge case…);
- a screen, route, state, data source, storage key, dependency or script changes;
- you add, remove or rename a tab, screen, sheet, setting, or feature rule (profile/account, downloads, quizzes, exam paging…).

**Where to write it — pick the right file(s):**
- **Every micro-decision (exact value, label, string, threshold, key, rejected idea, code-vs-register mismatch)** → `references/detail-register.md`. This is the catch-all: if it is too small for a principle file, it belongs in the register.
- **Rules & principles** → this `SKILL.md` (constitution A–I or feature sections) and the matching reference:
  - visual system (canvas, colour, icons, type, shape, copy, spacing) → `references/design-system.md`
  - routes/data/screens/copy strings → `references/screens.md`
  - shell, tab bar, TopBar/back, sheets, theme switch, fonts, hero → `references/sheets-and-shell.md`
  - quiz module / exam paging → `references/quiz-module.md`
  - profile/account, avatar, settings, download folder → `references/downloads-accounts.md`
  - commands, gates, harness recipes, pitfalls → `references/qa-checklist.md`
- **Implementation facts & history** (what was built, token tables, audit, screen tracker) → `DESIGN.md`.
- **Run/build/routes/user-facing usage** → `README.md`.
- **Version + changelog** → bump `version:` in the frontmatter below and add a dated line to the "Rules changelog" at the bottom of this file.
- If you also have the Hermes skill `mobile-first-web-app`, mirror the rule there so both stay in sync — the **project files are canonical** for this app.

**Definition of done (gate):** a task is NOT complete until (a) the new rule/correction/detail is written in the right file(s) above — including the detail register for micro-decisions, (b) conflicting older lines are updated or marked superseded (and any new rejection goes into the rejected-ideas log), (c) `DESIGN.md`/`README.md` reflect any behaviour change, (d) the changelog has a new line. Skipping this gate = task not done. When in doubt, write it down — future agents only know what's in these files.

## Folder map

```
mobile/
  package.json  vite.config.ts  tsconfig.json  index.html  .env.example
  public/        device/frame.png, fonts/ (Onest, NunitoSans + OFL), images/, manifest
  docs/          download-folder.md (Android SAF + iOS document picker), screens/ (reference captures)
  DESIGN.md      design system, old→new audit, screen tracker, tokens
  README.md      run/build, routes, structure, accounts, downloads, exam paging
  .agents/skills/ksbsa-mobile-app/
    SKILL.md                  ← this file (constitution + feature rules + protocol + changelog)
    references/
      design-system.md        canvas, colour roles, icon ban/universal size, type, shape, spacing/dividers, copy examples, tokens, components
      screens.md              route map, data layer, per-screen rules, canonical strings
      sheets-and-shell.md     frame preview, shell/tab bar/top bar/back, Sheet recipe, theme switch, fonts, hero
      quiz-module.md          quiz integration, browsing, check-in, 5-per-page exam, result, review
      downloads-accounts.md   profile store, avatar upload, inline settings, download folder + native bridge
      phone-frame-preview.md  DeviceStage measurement + CSS
      colour-roles.md         colour-as-role reference for desk/admin surfaces
      download-folder.md      native bridge summary
      shared-brand-rules.md   unified student + admin brand rules (shape, icons, type, colour roles, copy, allowed differences)
      detail-register.md      every micro-rule: exact values, thresholds, strings, keys, rejected ideas log
      qa-checklist.md         commands, gates, harness recipes, pitfalls, screenshot list
  src/
    main.tsx  App.tsx  index.css
    design/tokens.css
    lib/       api, types, constants, theme, framed, format, download, bulkDownload, downloadFolder,
               auth (GIS sign-in/session), authContext (AuthProvider/useAuth), profile, avatar, icons, useMediaQuery
    components/ AppShell, TabBar, TopBar, Sheet, Toast, DeviceStage, CampaignCard, CourseRow,
                CourseDirectory, FileRow, FileSheet, FilterSheet, FileTypeIcon, SelectionDock,
                EmptyState, AccountSheet, ProfileSettings, RequireAuth, AuthStage
    pages/     SignInPage, CompleteSignup, HomePage, LibraryPage, PastQuestionsPage, SearchPage,
               CoursePage, LecturerPage, ProfilePage, AboutPage
    quiz/      types/exam.ts, data/{courses.ts, *Questions.ts}, lib/{examSession, supabaseRest,
               examProtection, quizDisplay}.ts, components/{ExamWorkspace, SubmitSheet,
               AnswerReview, ExamWatermark, QuizRow}.tsx, pages/{QuizzesPage, QuizSemestersPage,
               QuizListPage, QuizPage, ResultsPage}.tsx
```

## The design constitution (read before touching UI)

### A. Clean interfaces

A clean interface has **one job per element, zero repetition, and self-evident actions**.

- One purpose per screen; one primary (solid blue) action per view. Everything else is a neutral `--control-bg` pill/circle with ink text and ink icons.
- Hierarchy comes from type weight, size and whitespace; grouping comes from one soft grey tile (`--tile`) behind `.sheet-card` panels and `.card` tiles — not borders, shadows, boxes-in-boxes or coloured cards.
- **Say it once.** No lead line restating the title, no eyebrow, no prompt above an obvious control, no explanatory footer under lists, no empty-state hint repeating its title, no repeated global facts per row. Delete before adding.
- Pills are controls only. Codes, percentages, timers and counts are plain text (the timer takes a tinted pill only at 5 min / 1 min warnings).
- Interactions must look interactive: chevrons/arrows on tappable rows, hover/press ink-mix background on rows, press scale on controls, `aria-label` on icon-only buttons, a visible camera badge on the avatar button.
- Back means the previous page (`navigate(-1)` when `history.state.idx > 0`, parent route only as deep-link fallback). Never hard-code back destinations.
- State survives: theme, profile, download folder, exam answers, current page and submissions persist locally (localStorage / IndexedDB).
- Forms are real fields (`<input>` inside `<form role="search">`), labelled, validated on submit with field-level messages. Empty/loading/error are designed states, never fabricated data.

### B. Clean canvas + one grey shade

- Light canvas is **near-white** (`--paper: #FDFDFC`; `--surface: #FFFFFF`; stage `#EFEFEC`). Never cream, beige, warm grey or tinted paper. Dark canvas `--paper: #0E1014` / `--surface: #171A20` / stage `#07080B`.
- The single background shade is **`--tile`** (`#F6F7F9` light / `#171A20` dark) and it belongs only behind `.sheet-card` list panels and `.card` tiles — never as a page background. Never invent a new grey or drop colour.
- Rejected: the blue `#C4DDF5` drop, grey page tints, tinted canvases. Light: panels grey, everything else paper. Dark: surface + hairlines.

### C. Less decorative colour + avoid icon colourisation

Colour is a **role**, not a mood. ~90–95% of the screen is neutral paper/tile/ink.

- **One accent**: `--blue` (`#004AAD` light / `#2F6FE0` dark) solid — the one primary button per view + selected option state only.
- **`--blue-tint` (`#E7EFFA` / `#16233A`) + `--blue-ink` is state/focus only**: selected chip/segment/row/filter/quiz option, active tab pill, answered tile, focus ring, `::selection`. Never secondary buttons, download buttons, banners, icon plates or whole panels.
- **Icons are ink.** Colour an icon only when the colour is state: (1) correct/wrong marks in answer review, (2) active tab icon (`--blue-ink` in the `--blue-tint` pill), (3) the selected quiz option letter disc, (4) `FileTypeIcon` logos, (5) poster artwork. No tinted circle plates around feature icons, no blue-washed icons, no decorative colour anywhere else.
- Neutral controls (`.btn-secondary`, `.text-btn`, `.file-dl`, `.btn-circle`) use `--control-bg` with ink text/icons. Feature banners sit on `--tile`, not blue-tint. No gradients, glows, glass, coloured banners or rainbow avatar tints.
- Semantic colours (`--success`, `--danger`) are text/markers only.
- Real tokens only: if a brief shows a placeholder hex (`#f4558*`, `#u66jdd`), never paste it — resolve the role to the real token in `references/design-system.md` §1.6 / §2.1 (e.g. primary `--blue #004AAD`, state `--blue-tint #E7EFFA`, grey drop `--tile #F6F7F9`, canvas `--paper #FDFDFC`). Never invent a "close" hex.

### D. Universal icon size and stroke

- `src/lib/icons.ts`: `ICON_SIZE = 20`, `ICON_STROKE = 2.2`. **Every** UI icon uses `size={ICON_SIZE} strokeWidth={ICON_STROKE}` — stroke matches the heavier UI type. No mixed 13–19px sizes.
- Exceptions only: tab bar `size={22}`; large empty-state/shield illustrations keep their size (28–36) at `ICON_STROKE`; tiny glyph ticks inside checkboxes; `DeviceStage` status bar; `FileTypeIcon` logos.
- Icon-only buttons: `.btn-circle` (`48px, padding 0, flex-shrink: 0`) over `.btn.btn-secondary`, `.icon-btn`/`.icon-btn-fill` 44px on bars, `.file-dl` 40px. Never `w-12 px-0` (unlayered `.btn` padding wins and the icon shrinks to ~8px).
- When an icon looks small, check the parent for flex shrinking before changing its size.

### E. Type — heavier and legible

- Fonts self-hosted: **Onest** (UI, 100–900) + **Nunito Sans** (display: screen titles, page headings, sheet titles, course/lecturer titles, wordmark, course/quiz codes). Preload both; no Google Fonts.
- Scale: screen title 27/750; page heading 20/750; section heading 17/700; sheet title 19/700; row title 16/650 (`.course-title`) / 15.5/650 (`.file-title`); meta 13/600; code 13/800 blue display; buttons 16/700 (small 15); inline actions 14; chips/segmented 14; inputs 16/550; option text 15.5/550; exam prompt 18/600; tab label `clamp(10px, 2.8vw, 11px)`/600. `--muted` `#5C584F` light / `#A6A299` dark (≥ 6.6:1).
- Sentence case everywhere; uppercase only inside the brand poster/wordmark. Tabular numerals for counts, timers, scores, references.

### F. Rounded and softer edges — universally

- Every control is a full pill or circle: buttons, `.text-btn`, chips, segmented track/items, search field (`--radius-pill: 999px`); inputs and filter cards 16px (`--radius-control`); cards/list panels/quiz options 20px (`--radius-card`); rows 16px; campaign hero 28px (`--radius-hero`); poster 24px; sheets 32px top corners (`--radius-sheet`); toast 18px; skeletons 14px.
- No sharp corners on any control or surface; rows inside a rounded panel clip to the panel (`overflow: hidden`). New controls take a radius from the scale — never 0/4/6/8/12px. Press feedback stays soft (`scale(.97)`).

### G. Alignment, spacing and less-visible dividers

- **One page gutter: 20px** (`px-5`) for headings, panels, section titles and content. Rows inside panels inset **14px** (`--row-x`) with vertical padding 16px → row text lands 34px from the screen edge. `.course-row` min-height 72px, `.file-row` 76px.
- Rhythm: tab heading `paddingTop: calc(var(--safe-top) + 10px)`; content after heading `mt-4` (16px); sections `mt-6` (24px); panels `mt-4`; list rows stack flush; chips/options `gap/space 8px`; card grids 12px; row icon→text 12px; option letter→text 10px; button icon→label 8px; exam question blocks `mt-7 pt-7` with a hairline.
- Spacing scale: 4px base — 4/8/10/12/14/16/20/24/28/32 only.
- Left-align all functional text; centre only the signed-out prompt and `EmptyState`.
- **Less-visible dividers:** light mode panels have no borders and no row dividers (`--divide`, `--card-border`, `--list-border` transparent; whitespace separates). Hairlines only where truly needed (`--line` 5% ink, `--line-strong` 10%, e.g. exam question separators). Dark mode uses `--line` hairlines on `--surface` panels. Inputs/chips/segments are filled `--field` with no border (focus adds blue border + tint ring). Rows never have borders; hover/press is an ink mix over `--tile`. Never box the same content twice.

### H. Copy — no tautologies, fillers or eyebrows

- **No tautology / restatement:** nothing may repeat the heading, the control, or the row beside it. (Bad: "Timed, shuffled practice · 11 quizzes" over the level chooser; "Choose a level" prompt; "You have not attempted a quiz yet." under "No quizzes yet".)
- **No eyebrows / kickers:** no mini uppercase or label above a heading ("PAST QUESTIONS" over "Past Questions", "QUICK LINKS" over cards, "ACCOUNT" over the name). The heading is the heading.
- **No fillers:** no "Oops!", "Welcome back!", "Ready to ace your exams?", "How it works", "Pro tip", "Please note", "Simply", "Just", "Easily", "Seamlessly", "In a hurry?", "Tap a card to open it", encouraging sign-offs, FAQ entries that restate the UI.
- **No repeated global facts per row:** attempts/level stated once where they apply (check-in meta line, chooser count).
- **Buttons are verbs:** Open, Select, Done, Choose, Change, Submit, Next, Prev, Finish, Save changes, Sign in, Sign out, Create account, Browse quizzes, Edit profile, Review answers, Keep working, Retake quiz (attempt n of N), Use browser default.
- Placeholders are examples ("Title or course code", "Course or year", "Name, reference or receipt ID", "you@knust.edu.gh"). Errors name the field and the fix ("Enter your full name.", "Enter a valid email address.").
- Allowed status copy: "Saved on this device.", "Download started", "Saved to KSBSA Materials", "Start the timer now — it does not pause.", "(optional)" on a truly optional field, the About description. Everything else gets deleted first.
- Full before→after table of what was removed in this build: `references/design-system.md` §4.2.

### I. Shape, motion, tokens

- Motion: `--ease-out`, `--ease-drawer`; 160ms controls, 200ms backdrop, 280ms sheet; press `scale(.97)`; reduced-motion respected. z-index: tab 30, selection dock 40, status bar 45, frame 50, sheet 70, home indicator 80, toast 90.
- Full light/dark token tables, class inventory, spacing quick-reference: `references/design-system.md` §2–§5.

## Feature rules (accumulated requirements)

### Navigation and shell
- Tab bar (**4 tabs only**): Home (`/`), Library (`/library`), Quizzes (`/quizzes`), Profile (`/profile`). **No Past Questions tab** — the Home quick card / Home route serves `/past-questions` (it stays inside the shell for layout but has no tab). `.tab-bar` grid `repeat(4, 1fr)`, padding `6px 8px calc(6px + var(--safe-bottom))`, label clamp above.
- Home bar: transparent KSB horizontal logo (26px, no plate; dark mode inverts via `--logo-filter`) + one 44px `--field` circle (Search). No avatar in the header — Profile is a tab.
- Pushed screens use `TopBar` (44px back circle, centred 16px/700 title, optional right slot). Back = previous page via history guard; deep-link fallback = parent route.
- Tab pages: `.page` → `px-5` heading (`paddingTop: calc(var(--safe-top) + 10px)`, `h1.screen-title`) → `.page-scroll page-enter mt-4` content. Pushed pages add `TopBar`.
- `/profile/settings` redirects to `/profile` (no settings screen). `/profile/about` is a pushed page.

### Screens
- Route table, data layer and per-screen rules: `references/screens.md`. Never repeat the course code line under the Course top bar; level · semester joins the department/lecturer meta line.
- Lists are index rows (`.sheet-card.divide-line` + `.course-row` / `.file-row`), never stacked cards. Two-dimension quiz browsing drills down level → semester → list via pushed screens with counts and an empty state per combination.
- Empty states: ink icon at `ICON_STROKE` (30px illustration), one 15px/600 fact line, optional action. No boxed filler.

### Auth gate & signup (mobile only — web stays open)
- `/sign-in` is the only public route; every other route is wrapped in `<Route element={<RequireAuth />}>`. No session → `/sign-in` (no return-to state). Session without a profile for its Google `sub` → forced to `/`, where `CompleteSignup` renders. After sign-in, sign-up or with an existing session → always `/` (Home); signed-in visits to `/sign-in` bounce to `/`; `*` → `/`.
- **Top half — campaign slide deck on flat `#004AAD`** (the portrait poster ground; no gradient, no watermark or logo row). `components/AuthStage.tsx`: `.auth-stage` → `.auth-slides` with three absolutely stacked `.auth-slide`s (`data-active` toggles opacity/translateY 460ms) + `.auth-dots` (bottom 40px, drop-shadowed; dot 6px `rgba(255,255,255,.5)`, active 20px pill `#fff`). Auto-advance every **4800 ms** (`setTimeout` chain), paused when `prefers-reduced-motion: reduce`; dots are tappable tabs. Every slide's copy starts at `calc(var(--safe-top) + 36px)` — clear negative space below the status bar.
  1. **Portrait** (`--portrait`): wordmark `KSBSA PRESIDENT` / `HOPEFUL '27` (absolute, top `calc(var(--safe-top) + 36px)`, uppercase display 900 `clamp(25px,7vw,30px)` lh 1.02, centred) + `/images/vp-portrait.png` absolute bottom-centred `height: 70%` (width auto) so his head sits ~26px under the wordmark; nothing else.
  2. **Student** (`--student`): no eyebrow, no sticker. Copy starts at `calc(var(--safe-top) + 108px)` (title top aligns with the disc's top edge); logo top-left.  Title `All your course material in one place!` (one flowing sentence, `text-wrap: balance`, display 900 uppercase, `z-index: 1`); bright-light decor — `.auth-burst--student` ray burst (glow .32 + repeating-conic rays .3 at 2.6°/11°, masked fade to 74%) at `right:-74; top:44; 360px` over the deep tone disc (`right:-80; top:172; 300px; #0b3e8c`), and two white 4-point `.auth-spark`s (`--a` right 28 top 78, 20px; `--b` left 26 top 250, 12px); editorial cut-out `/images/auth-student.webp` bottom-right `height: 72.5%` (`right:-104px; bottom:0`, bleeds off the right edge) layered **on top** of the title (`z-index: 2`) so the title's first line tucks behind her while the rest stays readable.
  3. **Archive** (`--papers`): no eyebrow; copy starts at `calc(var(--safe-top) + 108px)`; logo top-left. Right-aligned `Every past / question` + right-aligned sub `sorted by course / and semester` (Onest 500 15px white .86); tilted white print card `.auth-print` (`left:-18px; bottom:74px; width:244px; padding:8px 8px 10px; rotate(-5°)`) holding `/images/auth-papers.webp`; white round seal `.auth-seal` (`left:190px; bottom:148px; 74px`, `SEM 1 / SEM 2`, rotate 8°); deep tone disc bottom-left; white ring arcs `.auth-rings--papers` bottom-right; a second tilted print `.auth-print--sheet` (`left:26px; top:198px; width:152px; rotate(5deg)`) with `/images/auth-sheet.webp` (answer sheet still-life) mid-left, plus sparks `--d` (right 26, top 76) and `--e` (right 56, bottom 162). White logo `/images/ksb-logo-horizontal.png` top-left (`left:24px; top: calc(var(--safe-top) + 14px); height:22px; brightness(0) invert(1)`).
  Title style: display 900 uppercase `clamp(27px,7.6vw,32px)`, lh .97, ls −0.02em. Sticker/seal/sparks: white; ink `#15171c` on white shapes (constant in both themes).
- **Bottom panel** (surface, `margin-top: -24px`, 32px top corners, 24px padding): `Welcome` badge pill (`--field` bg, `--ink-2`, 12/650, 5px 11px) → display heading 26/750 **`Sign up to KSBSA`** (default mode) ⇄ **`Sign in to KSBSA`** → 50px blue Google pill (white 22px G circle, `Sign up with Google` ⇄ `Sign in with Google`, busy `Signing up…`/`Signing in…`) → error line → switch line `Already have an account? Sign in` ⇄ `New to KSBSA? Sign up` (14/500 muted + blue 700 button; toggling only swaps copy — the Google flow is identical) → alt row `Need help?` + flat blue text link `Contact` (no icon; mailto, hairline top border). No panel sub, no `or` divider, no website link, no legal line.
- **Account model (session vs profile).** A Google `sub` is the account; the profile (fullName, level, indexNumber, photo) is saved per `sub` in `ksbsa-mobile:profiles` with the active one mirrored in `ksbsa-mobile:profile`. `signOut()` clears the session only (profile stays). `RequireAuth`: no session → `/sign-in`; session with no profile for that `sub` → redirect to `/` and render onboarding there; otherwise the app. Completing onboarding or signing in always lands on Home (`/`). A returning account therefore never sees onboarding again; a different Google account on the same device gets its own onboarding and its own profile slot.
- **Onboarding (`CompleteSignup`).** `AuthStage variant="compact"`: flat-blue stage, centred `Welcome` pill + `ONE LAST STEP` display 900 title over a light burst + spark. Panel: identity line (avatar 28px + email), `Full name` (prefilled from Google, editable), `Level` segmented (default Level 100), optional reference number, `Create account` → `completeSignup({ fullName, level, indexNumber })` (toast `Account created`), text button `Use another Google account` → `signOut()`. Title `Create account — KSBSA`.
- **Editing the profile.** `AccountSheet` (`Edit profile`): `Full name` input (min 2 chars, error `Enter your name.`), read-only `Email` row + caption `Email comes from your Google account.`, `Level` segmented, `Reference number (optional)`, `Remove photo` (when a custom photo exists), note `Saved on this device.`, footer `Cancel` / `Save changes` → `updateProfile({ fullName, level, indexNumber })`, toast `Profile updated`.
- Auth provider: Google Identity Services **token client** — `google.accounts.oauth2.initTokenClient({ client_id, scope:'openid email profile', ux_mode:'popup', callback, error_callback }).requestAccessToken({ prompt:'select_account' })` opened from the custom button; `fetchGoogleIdentity(access_token)` reads `https://openidconnect.googleapis.com/v1/userinfo` and checks `email_verified`, `email`, `sub`. Session in `ksbsa-mobile:session`; profile in `ksbsa-mobile:profile` + `ksbsa-mobile:profiles` bound by Google `sub`. `VITE_GOOGLE_CLIENT_ID` from `.env.local`; the client **secret** never goes in the bundle; Google Cloud Console must authorise the origin (`http://127.0.0.1:5174` in dev). The framed status bar turns white via `html.auth-active`.
- Full details, error strings, legacy migration, native-build notes: `references/downloads-accounts.md` §1.

### Profile / account (student's profile, not the campaign poster)
- Signed-in layout: identity tile (80px avatar: uploaded photo → Google photo → initials on `--control-bg`, camera badge opening image picker, name/email/`Level · reference`, full-width Edit profile) → results panel (`My results` row + real stats from stored submissions or `No attempts yet.` + `Browse quizzes`) → inline Settings (Appearance segmented: System / Light / Dark A / Dark B + Download folder, one grey panel) → About row → Sign out (confirm sheet `Sign out?` — `Sign in again with Google to get back in. Your profile and quiz results stay on this device.`).
- No signed-out Profile view: the gate sends signed-out users straight to `/sign-in`. Old local demo account (`Kwame Mensah`) and `ksbsa-mobile:signed-out` flag are gone; legacy local profile with the same email is adopted once on first Google sign-in.
- Edit profile sheet: read-only `Full name` / `Email` rows (`From your Google account.`), Level segmented, optional reference, `Remove photo` (only when a custom photo exists), `Saved on this device.`
- Avatar upload (`src/lib/avatar.ts`): centre-crop 256px JPEG data URL (~5–15 KB), white canvas fill, 20 MB cap, `image/*` only; `updateProfile({ photo })` merges so edits never wipe it; camera badge + file input; test via `DataTransfer` (see `downloads-accounts.md`).
- The profile page must fill the viewport — a sparse "header + rows + buttons" screen gets rejected.

### Download folder
- Settings → Download folder row (`ProfileSettings`). Web: Chromium `showDirectoryPicker`, handle in IndexedDB (`ksbsa-mobile`/`handles`/`download-folder`), name in `ksbsa-mobile:download-folder`; `ensureWritableFolder()` at click start, `writeBlobToFolder()` writes; single downloads + bulk ZIPs route through it with silent `<a download>` fallback.
- Unsupported browsers show `Device downloads` + platform note instead of a dead button. Native bridge `window.KSBSAStorage` (`pickDownloadFolder`, `saveFile`, `clearDownloadFolder`); Android SAF + iOS document picker in `docs/download-folder.md`.

### Quizzes
- Module copied into `src/quiz/`; lazy routes (`React.lazy`) so question banks (~400 kB) stay out of the main chunk; never import quiz data into Home/Library just for counts (`QUIZ_COUNT` constant in `lib/constants.ts`).
- 11 quizzes: 5 Level 100 + 6 Level 200, all `sem-1`; Level 300 listed with `No quizzes yet`; Semester 2 empty state. Original rules intact: shuffled questions/options, wall-clock deadline, 2 attempts per student, no right/wrong until submit, lock at 00:00, receipt `KSB-XXXX-XXXXX-XXX`, exam protection shield + watermark.
- **Exam pages 5 questions at a time** (`QUESTIONS_PER_PAGE = 5`): header opener `Questions 1–5 of N`, `n answered`, progress `pageEnd / total`; five blocks separated by hairlines; dock only Prev (neutral, disabled on first page) and Next / Finish; grid sheet jump lands on the containing page; scroll resets on page change; `session.currentPage` remains a question index (`pageStart = floor(focusIndex / 5) * 5`).
- Storage: `ksb_exam_session_v1:<slug>`, `ksb_exam_submissions_v1`, `ksb_exam_config_v1`; Supabase mirror optional via `VITE_SUPABASE_URL` + publishable key; otherwise `Saved on this device.`
- Details: `references/quiz-module.md`; results lookup rows open the review sheet; result screen uses plain large score + unboxed facts.

## Build from scratch — procedure

1. **Recon the product and data.** Read the repo's README, API endpoints and types; hit the live API to see real counts. Identify the brand assets to copy into `mobile/public/` (logo, portrait, lecturer photos, fonts + OFL).
2. **Scaffold `mobile/`.** `package.json` with scripts `dev`, `build` (typecheck + vite build), `preview`, `typecheck` and declared dependencies (react 19, react-dom, react-router-dom 7, lucide-react, fflate; dev: vite 6, @vitejs/plugin-react, tailwindcss 4, @tailwindcss/vite, typescript 5.8, @types/*). `vite.config.ts`: dev port 5174 strict, host 127.0.0.1, proxy `/api` + `/coursematerial` to the API origin (`VITE_API_ORIGIN`). `index.html`: font preloads, web-app meta, manifest. `tsconfig` strict + `noUnusedLocals`.
3. **Tokens and fonts first.** `src/design/tokens.css` with the `@theme inline` mapping, four theme blocks, `--control-bg*`, grouping tokens, radii, motion, safe areas, logo filter, fonts via `@font-face` from `public/fonts/`. `src/index.css` with the component classes (see `design-system.md` §3).
4. **Shell before screens.** `DeviceStage`/framed wrapper (`references/phone-frame-preview.md`), `ThemeProvider` (`data-theme` + `ksbsa-mobile:theme` + `?theme=`), `ToastProvider`, `AppShell` (Outlet + TabBar), `TopBar` with history-aware back, `Sheet` primitive (one rAF open, drag-to-dismiss, Escape, focus ref, `aria-modal`, not portalled), `Toast`.
5. **Build screens as content-first lists** (Home, Library + FileSheet + FilterSheet + SelectionDock, Past Questions, Search, Course, Lecturer) with `CourseRow`, `FileRow`, `CourseDirectory`, `EmptyState`. Every list gets loading/empty/error states.
6. **Profile + account + settings** (`ProfilePage` tab, `AccountSheet`, `ProfileSettings`, `profile.ts`, `avatar.ts`) per `downloads-accounts.md`.
7. **Integrate quizzes** (`src/quiz/` copy + lazy routes) per `quiz-module.md`; keep the 5-per-page exam.
8. **Downloads** (`downloadFolder.ts`, `download.ts`, `bulkDownload.ts`, bridge) per `downloads-accounts.md`.
9. **Verify** (gates in `references/qa-checklist.md`), capture reference screens to `docs/screens/`, then update `DESIGN.md`, `README.md` and these rules per the Living rules protocol.

## Fonts, assets and brand facts (this project)

- Fonts: `public/fonts/Onest-VariableFont.woff2` (UI), `public/fonts/NunitoSans-VariableFont.woff2` (display) + `*-OFL.txt`. Preload in `index.html`.
- Logo: `public/images/ksb-logo-horizontal.png` (colour-to-alpha, trimmed; 26px high on the Home bar; dark mode `--logo-filter: brightness(0) invert(1)`). Emblem `ksb-logo-emblem.png`. Campaign portrait `vp-portrait.png` (Home card bottom-anchored 94%, About poster 96%, never clip the head / keep copy column clear of the figure). Lecturer photos in `public/images/lecturers/`. Frame `public/device/frame.png` (210×432 source → 420×864 CSS frame, 393×852 logical viewport).
- Contact: `CONTACT_INFO.email = ksbsa.vp@gmail.com` (`mailto:ksbsa.vp@gmail.com`). Creator credit: "Gar AI Labs — Built by Ewoke Lenny Bryan" → `https://www.garailabs.tech/projects/ksbsa`. Version 1.0.
- Levels: `level-100`, `level-200`, `level-300` (labels Level 100/200/300). Semesters: `sem-1`, `sem-2`. Specializations: Accounting, Banking & Finance, HRM & Mgt, Logistics & BIT, Marketing, IBM.
- Quiz banks: 11 quizzes (5 Level 100: Business in Ghana 140q/120min; Business Mathematics Part 1 & 2 60q/30min; ICT in Business Part 1 & 2 60q/30min. 6 Level 200: Microeconomics Parts 1–2, Introduction to HRM Parts 1–2, Introduction to International Business Parts 1–2 — 60q/30min each), all `semester: 'sem-1'`, default 2 attempts. Question files in `src/quiz/data/` (120–140 questions each).

## Verification and pitfalls

Run `tsc` + `vite build`, then the visual (320/393/768/1280 × light/dark) and interaction passes in `references/qa-checklist.md`, then the Living rules gate. The pitfalls section there covers failures that actually happened: tiny icons from `w-12 px-0`, unlayered CSS beating utilities, `--surface-2` invisibility on grey, forced-light ordering, profile edits wiping the photo, hard-coded `backTo`, tab-grid mismatch, poster placement, HMR during captures, `.port` lock in the harness.

## Rules changelog

- **2.7.2 (2026-12-22)** — **Quiz cloud sync wired.** `VITE_SUPABASE_URL` (`https://cvnrfjughnmobkjzqoof.supabase.co`) and `VITE_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_…`, client-safe, the `apikey` header only) are repo variables on `deloyd-axe/ksbsa-app`, passed into the Pages build (`web.yml`), and in `web/.env.local` for the 5174 preview. Supabase REST reflects the GitHub Pages origin (`Access-Control-Allow-Origin: https://deloyd-axe.github.io`) and both `exam_submissions` and `course_settings` answer 200 with the publishable key — so quiz config gate, submissions and attempt deletes sync from the app and site.

- **2.7.1 (2026-12-22)** — **CI: Gradle plugin portal fallback.** GitHub runners intermittently fail resolving `org.gradle.toolchains.foojay-resolver-convention:1.0.0` from plugins.gradle.org (`Plugin [...] was not found ... Searched in: MavenRepo, Google, Gradle Central Plugin Repository`, from `node_modules/@react-native/gradle-plugin/settings.gradle.kts:16`). The Android workflow now writes `~/.gradle/init.d/plugin-mirror.gradle` with `beforeSettings { settings -> settings.pluginManagement.repositories { maven { url = uri('https://maven.aliyun.com/repository/gradle-plugin') } } }` — `beforeSettings` fires for included builds too (verified locally: root + @react-native/gradle-plugin + expo plugin builds).

- **2.7.0 (2026-12-22)** — **Phone-app audit: live data, safe area, theme, downloads bridge.** (a) **API**: the production build called same-origin `/api/*` (the Vite proxy only exists in dev) so GitHub Pages and the APK showed "Couldn't load courses". Fix: `VITE_API_BASE: https://ksbsamaterials.vercel.app` in `.github/workflows/web.yml`, and public CORS on the API: worker `PUBLIC_CORS_HEADERS` / `withPublicCors()` for every public GET + `OPTIONS`, `Access-Control-Allow-Origin: *` on `/coursematerial/*` (with `Expose-Headers`), and the same headers in the portal's `vercel.json` for `/api/(.*)` and `/coursematerial/(.*)` (the Vercel project is git-connected, so a push deploys it — verified live). (b) **Top gap**: RN `paddingTop: insets.top` **plus** the page's `env(safe-area-inset-top)` (the WebView still reports the real cutout inset) doubled the status-bar area. Rule: the WebView is full-bleed edge-to-edge (no RN padding); the boot script pins `:root { --safe-top: <insets.top>px; --safe-bottom: <insets.bottom>px }` with `!important`, mirroring the preview frame's `--safe-top: 64px`. (c) **Theme**: WebView `prefers-color-scheme` stayed light under Android dark mode, so a dark shell painted a light page. Rule: the boot script sets `html[data-theme]` to the RN resolved scheme whenever the page has no explicit `data-theme` (web mode `system`); explicit Light/Dark A/Dark B always win. (d) **Downloads**: the web already carried the `window.KSBSAStorage` contract; the shell now implements it (`lib/nativeBridge.ts`): SAF folder picker (`ksbsa-mobile:download-folder-uri`), `saveFile` via `StorageAccessFramework.createFileAsync` + base64 write, `shareFile` via `expo-sharing` for the ZIP-with-no-folder fallback, `clearDownloadFolder`, and `navigator.share` over RN `Share`. Single-file fallback without a folder uses the anchor → `react-native-webview` DownloadListener → Android DownloadManager. `ProfileSettings` native label `Device downloads`, hint "Choose a folder to keep your files and ZIP archives together." See `references/native-shell.md`.

- **2.6.1 (2026-12-22)** — **Release reset to v1.1.0 + proof the APK equals the preview.** All earlier releases/tags (`android-v2..v4`), an in-flight run and all Actions npm caches were deleted; `native/app.json` + `native/package.json` version `1.1.0`; the Android workflow now publishes tag `v1.1.0` / release `KSBSA app — Android v1.1.0` / asset `ksbsa-app-android-v1.1.0.apk` with no npm cache. The shell loads the Pages build, which was verified byte-identical to a local `VITE_BASE=/ksbsa-app/ npm run build` of the preview source (`index-a7nvdpiG.js`, `index-CNzQtiwK.css`) — so the APK renders exactly what `http://localhost:5174/` renders. The user's preview screenshot (dark `dark-b` theme) came from the local server; theme inside the app follows the device/system or the in-app Appearance setting, so compare in the same theme.

- **2.7.0 (2026-12-22)** — **Level 100 Semester 2 lecturer data added (user request).** Recorded the lecturer-data rule in `references/detail-register.md` §8: official KNUST directory display names verbatim (substring match links course → profile), empty bio/research fallbacks, 400×400 photos mirrored in web portal + app `public/images/lecturers/`, data added as numbered portal migrations and read by both apps through the shared API. Data: Business Communication → Dr. (Mrs.) Priscilla Addo Asamany; Psychology → Dr. Kwame Ansong Wadei; Business Statistics → Dr. Francis Kamewor Tetteh; Communication Skills 2 → Dr. Dora Mensah; Conflict Resolution → Mr. Anthony Augustine Aidoo; Critical Thinking → Dr. Enya Besa Ameza-Xemalordzo (`migrations/0011_level100_sem2_lecturers.sql`).
- **2.6.0 (2026-12-22)** — **Native app = the preview, screen for screen (user correction: the APK showed a simplified RN rewrite; "let's make that preview an app, screen for screen").** `apps/consumer/native` no longer re-implements screens: it is a **WebView shell** (`app/index.tsx`, `react-native-webview`) loading the live Pages web app (`https://deloyd-axe.github.io/ksbsa-app/`) so every screen is literally the preview code rendered by the phone's Chromium. The only native surface is the sign-in gate: `components/SignInView.tsx` is a 1:1 RN port of the web 3-slide deck (paging `ScrollView` → real swipes, auto-advance 4800 ms, dots, burst/sparks/discs/prints/seal drawn with `react-native-svg`). Web side: `SignInPage` with `?native=1` renders the panel only (`.auth-page--native`, no deck — the deck is native there); `authContext` posts `{type:'ksbsa:session'|'ksbsa:signed-out'}` to `window.ReactNativeWebView`; the bridge is `WebBrowser.openAuthSessionAsync(…/sign-in?native=1, 'ksbsa://auth')` and the session returns on `ksbsa://auth?session=<encoded JSON>`. Android back walks the SPA (`window.history.state.idx`) and exits via the `ksbsa:back-root` message. **Never repeat:** seeding only the session is NOT enough — the WebView localStorage starts empty, so v3 returning students (profile in AsyncStorage only) were forced back onto "ONE LAST STEP" onboarding. The shell must migrate the whole archive before boot via `injectedJavaScriptBeforeContentLoaded`: `ksbsa-mobile:session`, `ksbsa-mobile:profile`, `ksbsa-mobile:profiles` (backfilled from `profile` when missing), `ksbsa-mobile:theme`, each written **only if the key is null** (never overwrite web state); WebView `key` = `sub:signedInAt` so a new session remounts and re-seeds. See `references/native-shell.md`.

- **2.5.0 (2026-12-21)** — **Workspace restructure + native Expo Router port + CI releases.** Workspace folders renamed: consumer web app `apps/consumer/web` (Vite, also the live gate on GitHub Pages at `https://deloyd-axe.github.io/ksbsa-app/`), admin `apps/admin`, shared `apps/shared`. New sibling app **`apps/consumer/native`** — an Expo Router (SDK 58, RN 0.88) port of the consumer app: routes `sign-in`, `onboarding`, `(tabs)/{index,library,quizzes,profile}`, `past-questions`, `search`, `course/[slug]`, `lecturer/[id]`, `quizzes/[level]`, `quizzes/[level]/[semester]`, `quiz/[slug]`, `results`, `about`; libs `theme.tsx` (System/Light/Dark A/Dark B), `auth.tsx`, `api.ts`, `quiz.ts` (local submissions in AsyncStorage `ksb_exam_submissions_v1`), quiz data copied from web. Auth bridge: the native app opens `https://deloyd-axe.github.io/ksbsa-app/sign-in?native=1` with `WebBrowser.openAuthSessionAsync(url, 'ksbsa://auth')`; the web sign-in page detects `native=1` and (once a session exists) redirects to `ksbsa://auth?session=<encoded JSON>`; the app stores it as `ksbsa-mobile:session` (AsyncStorage) — no native Google client IDs needed (the GitHub Pages origin must be an authorized JS origin for the Google OAuth web client). Web asset URLs now go through `lib/asset.ts` (`import.meta.env.BASE_URL`) so the build works under `/ksbsa-app/`; `vite.config.ts` `base: VITE_BASE || '/'`; `BrowserRouter basename` from BASE_URL; manifest paths relative. Repos: `deloyd-axe/ksbsa-app` (public; consumer web + native; GitHub Pages deploy, Android APK workflow → GitHub Release `android-v<run>`, iOS simulator workflow) and `deloyd-axe/ksbsa-admin-app` (private; admin prototype + Expo app `com.deloydaxe.ksbsaadmin`, Android APK workflow → Release, iOS simulator workflow). App ids: consumer `com.deloydaxe.ksbsa`, scheme `ksbsa`, name `KSBSA`; admin `com.deloydaxe.ksbsaadmin`.
- **2.4.0 (2026-12-21)** — **Auth routing audit (user: sign-in/sign-up landed on Profile).** Sign-in and sign-up always finish on **Home (`/`)**. `SignInPage` no longer reads `location.state.from` — any session redirects to `/`. `RequireAuth`: no session → `/sign-in` (no state); session without a profile for its `sub` → forced to `/` where onboarding renders (never stays at `/profile` or another deep link); `CompleteSignup` calls `navigate('/', { replace: true })` after `completeSignup`. `*` → `/`; signed-in visits to `/sign-in` → `/`. Verified: signed-out `/profile` → `/sign-in`; session/no-profile `/profile` → `/` onboarding → submit → `/` Home (Home tab active); signed-in `/sign-in` → `/`; unknown → `/`; signed-out deep links → `/sign-in`.
- **2.3.0 (2026-12-21)** — **Bold layering pass (user: "playing it too safe").** Slide 2: student cut-out `height: 72.5%` (+25% from 58%), anchored `right: -104px` so her right side bleeds off the stage edge and her head sits at x≈260–354 — line 1 of the title now tucks behind her hair while lines 2–3 stay clear; tone disc `right:-80; top:172; 300px` (top edge = text top); burst `right:-104; top:6; 420px`. Slide 2 & 3 copy moves up from `safe+150`/`safe+112` to `safe+108` (title top = disc top edge, 172 front-framed). White horizontal KSBSA logo (`/images/ksb-logo-horizontal.png`, height 22, `filter: brightness(0) invert(1)`) added top-left (`left:24px; top: calc(var(--safe-top) + 14px)`) on slides 2 and 3. Slide 3 balanced with a second tilted white print card `--sheet` (`left:26px; top:198px; width:152px; rotate(5deg)`) holding the new generated still-life `/images/auth-sheet.webp` (answer sheet, red pen, paperclips; 860×642, ground normalised to `#004AAD`), plus two extra 4-point sparks (`--d` right 26 top 76; `--e` right 56 bottom 162) and brighter ring arcs (border .32/.22).
- **2.2.0 (2026-12-21)** — **Slide text lowered, rays brighter, Contact without icon (user direction).** Slide 2 copy drops from `safe-top + 36px` to `safe-top + 150px` so the title sits mid-stage and its right edge runs behind the student cut-out (she layers above it — legibility is fine); slide 3 copy drops to `safe-top + 112px`. `.auth-burst` brightened: glow `rgba(255,255,255,.32)`, rays `.3` at 2.6°/11°, mask holds to 44% (`rgba(0,0,0,.72)`) and fades to 74%; `--student` burst is 360px at `right:-74; top:44`. Panel alt row `Need help? Contact` loses the mail icon (plain blue text link only).
- **2.1.0 (2026-12-21)** — **Slide 2 restyle + account handling fixed (user direction).** Removed the eyebrow rows (`The library 02`, `The archive 03`) and the white sticker on slide 2 from both the deck and slides. Slide 2: title is now `All your course material in one place!` (no forced breaks, `text-wrap: balance`, uppercase display 900), allowed to run edge to edge with the student cut-out layered **on top** of it (`student z-index 2` > `title z-index 1`) so the title passing behind her stays readable; student `height: 58%` (was 50%), still anchored right (`right:-12px`); bright-light decor added — `.auth-burst` ray burst (radial glow + `repeating-conic-gradient` rays, radial mask) behind the disc at top-right, plus 4-point `.auth-spark` stars (`--a` top-right 20px, `--b` left 12px). Onboarding header: flat-blue compact stage (`.auth-stage--compact`) with centered `Welcome` pill + `ONE LAST STEP` display 900 title over its own `.auth-burst--compact` + `.auth-spark--c` (top 96px). **Account handling:** `signOut()` now clears the Google session only — the profile stays on the device; profiles are archived per Google `sub` in `ksbsa-mobile:profiles` (plus the active `ksbsa-mobile:profile` mirror), so a returning account signs in straight into the app (no repeated onboarding) and a second account on the same device gets its own onboarding without destroying the first profile. Full name is editable: onboarding has a prefilled editable `Full name` field; `AccountSheet` has a `Full name` input (min 2 chars, error `Enter your name.`), email stays read-only with caption `Email comes from your Google account.`; `updateProfile({ fullName })` accepted. `RequireAuth` still gates on `session` and `profile` matched by `sub`. Sign-out sheet copy: `Sign in again with Google to get back in. Your profile and quiz results stay on this device.` Onboarding panel copy: identity line (avatar + email), `Full name`, `Level`, `Reference number (optional)`, `Create account`, `Use another Google account`; title `Create account — KSBSA`.
- **2.0.0 (2026-12-21)** — **Sign-in slide deck second pass (user correction: slides 2–3 were "really really poor… lack any deco design or editorial taste"; text sat under the status bar).** All slides now start `calc(var(--safe-top) + 36px)` below the status-bar band with clear negative space above. Slide 1: wordmark is absolute at that top offset, portrait `height: 70%` absolute bottom-centred so the head sits ~26px under the wordmark. Slide 2 (student): eyebrow row `— THE LIBRARY (02)` + 3-line display title, deep tone disc behind her head, editorial cut-out `auth-student.webp` bottom-right (`height: 50%`, right −12px), white rotated sticker `● SLIDES · HANDOUTS · OUTLINES` bottom-left. Slide 3 (archive): right-aligned eyebrow `— THE ARCHIVE (03)` + `EVERY PAST QUESTION` + right-aligned sub `sorted by course and semester`, tilted white print card (`auth-print`, 244px wide, −5°, white 8px frame) bottom-left holding the cropped still-life `auth-papers.webp`, white `SEM 1 / SEM 2` round seal on its corner, deep disc bottom-left, white ring arcs bottom-right (`auth-rings`). Title display 900 uppercase `clamp(27px,7.6vw,32px)` lh .97. `auth-books.webp` removed.
- **1.9.0 (2026-12-21)** — **Sign-in screen second pass (user direction).** Top half: removed everything from the admin replica (gradient, tone discs, rings, watermark, emblem row, kicker, title, sub) and filled it with the flat campaign blue `#004AAD` (the portrait poster ground); added a 3-slide auto-advancing deck (`AuthStage`): slide 1 — centred `KSBSA PRESIDENT / HOPEFUL '27` wordmark above the portrait's head with nothing else; slide 2 — "Access all your course materials and take quizzes" + editorial book photo `auth-books.webp`; slide 3 — "Every past question, sorted by course and semester" + editorial past-papers photo `auth-papers.webp` (both generated real-photo style, backgrounds normalised to exact `#004AAD`); dots (6px, active 20px pill) at bottom 40px; auto-advance 4800 ms, paused for reduced motion. Bottom panel: `Welcome` badge pill, display heading `Sign up to KSBSA` ⇄ `Sign in to KSBSA`, 50px blue Google pill (`Sign up with Google` / `Sign in with Google`), switch line `Already have an account? Sign in` ⇄ `New to KSBSA? Sign up`, `Need help? [Mail] Contact` row; removed panel sub, `or` divider, website link and legal line. CompleteSignup compact stage is now flat blue with centred `Almost there` kicker + 40px `Your account`.
- **1.8.0 (2026-12-21)** — **Sign-in screen rebuilt as a 1:1 replica of the admin desk sign-in layout** (user correction: the paper-minimal sign-in and a portrait-poster stage were both rejected). `components/AuthStage.tsx` + `.auth-*` CSS copy the desk stage exactly: gradient blue `linear-gradient(164deg,#105cc9,#004aad 46%,#00327a)` (dark `#0d3f8f→#0a2f6b→#061d45`), tone disc a (`right:-92;top:-96;268px;#4a8ae6;.3`), tone disc b (`left:-84;bottom:-136;260px;#002b6b;.5`), corner rings svg (248px; r123/r90/r57 at .22/.16/.12 white), emblem watermark (`left:-66;bottom:-44;220px;.065`; hidden in compact), emblem 26px + "KNUST School of Business" row, kicker pill (ShieldCheck 20 + "Student access only"), 48px/800/0.96 display title "Resource / Portal", 15/400 sub max 286. Panel: `margin-top:-24px`, 32px top radius, 24px padding, "Sign in" 20/700, sub 14/500 "Use your Google account to open the library.", 50px blue Google pill (custom button + white 22px G circle), "or" divider, secondary blue text link (Globe) "Open the website without an account" → the web portal, alt row "Need help? [Mail] Contact" (flat blue text-btn, mailto), legal "Only students can sign in · ksbsa.vp@gmail.com". White framed status bar via `html.auth-active`. `CompleteSignup` reuses the stage in compact mode ("Almost there" / "Your / account", watermark hidden) + panel form. Auth provider switched from the rendered ID-token button to the GIS **token client** (`google.accounts.oauth2.initTokenClient` → popup, `requestAccessToken({prompt:'select_account'})`, `fetchGoogleIdentity(access_token)` via userinfo) so the button matches the desk's blue pill; `signInWithIdentity` replaces `signInWithCredential`; errors shown under the button with the button returning to enabled.
- **1.7.0 (2026-12-21)** — **Compulsory Google account (mobile only; web stays open).** `src/lib/auth.ts` (GIS script loader, `identityFromCredential` JWT checks, `ksbsa-mobile:session`), `src/lib/authContext.tsx` (`AuthProvider`/`useAuth`), `components/RequireAuth.tsx` gate around every route except `/sign-in`, `pages/SignInPage.tsx` (Google-rendered pill button, outline in light / filled_black in dark, width clamp 200–360, error + Retry, copy), `pages/CompleteSignup.tsx` (first-time account: read-only Google identity, Level segmented, optional reference, `Create account`). `UserProfile` gains `sub` + `googlePhoto`; name/email are read-only in the edit sheet ("From your Google account."); old local demo/signed-out profile states removed (legacy local profile auto-adopts on matching email sign-in). `VITE_GOOGLE_CLIENT_ID` in `.env.local` (from `.env.txt` Client_ID; client secret never enters the bundle — origin must be authorised in Google Cloud Console). Gate redirects to `/sign-in` remembering `from`; signed-in sign-in visits bounce back. Removed `19-profile-signed-out.png`; added `00-sign-in.png`, `22-complete-signup.png`, refreshed `15-profile.png`, `18-profile-edit.png`. Copy: About/meta description no longer claim "no account needed".
- **1.6.0 (2026-12-21)** — **Admin desk unified.** Applied the student rules to the admin app (prototype CSS `Unified brand pass` block + Expo `theme.ts`/`ui.tsx`/screens, `shared/tokens.css`, `admin/RULES.md`, `admin/DESIGN.md`): pill controls; 16/20/28/32 (alert 24, toast 18) radius scale; flat content (no tile shadows); 20px / 2.2 icons everywhere (tab bar 22, empty illustration 28, ring marks 14 inside ring, file glyphs); light muted `#5C584F`; grey list panels in light (`--list-bg: tile`, 20px, 14px inset); neutral `--control-bg` secondary buttons; heavier type (row title 16/650, meta 13/600, buttons 16/700, chips/segmented 14, inputs 16/550). Admin keeps its own dark palette (muted `#96928A`) — exposed in the student app as Dark B. Copy: admin file-row meta trimmed to code · level/sem · size (downloads stay on the detail sheet); upload format/size hint said once. New reference `shared-brand-rules.md`: both surfaces one brand (shape, icon, type, colour roles, copy discipline, allowed differences, admin learnings incl. storage meter 10-cell strip, neutral avatars, text-only status).
- **1.5.0 (2026-12-21)** — App moved to the shared mobile workspace as `apps/consumer/web/` (standalone `npm install`; old `ksbsa-resource portal/mobile/` removed); every path in the rules/docs is now relative (no absolute drive paths) with a "Shared workspace and relative paths" section; universal copy of this skill mirrored to the workspace-level `../../.agents/skills/ksbsa-mobile-app/`. Added **Dark B** appearance mode (admin desk dark palette: muted `#96928A`, 16px panel radius, warm warn `#E4B36C`/`#2A2114`, critical `#FF8A80`/`#2C1A19`): four modes System / Light / Dark A / Dark B (`?theme=system|light|dark|dark-b`, `data-theme="dark-b"`, media selector excludes light and dark-b, `ExamWatermark` treats dark-b as dark).
- **1.4.0 (2026-12-21)** — Added `references/detail-register.md` (exhaustive micro-rule register: exact numbers, colour/type/icon/spacing values, shell/frame/sheet/toast/dock micro-rules, feature strings, storage key table, rejected-ideas log, "how to keep this register true"). Protocol clarified: the six themes were examples — **every smallest detail is recorded**; passing remarks from the user are triggers; micro-decisions go in the register. Corrected the recent-searches key (`ksbsa-mobile:recent-searches`, last 6 terms).
- **1.3.0 (2026-12-21)** — Expanded the constitution with explicit sections: clean canvas (§B), less decorative colour + avoid icon colourisation (§C), real tokens only (§C), universal rounded edges (§F), alignment/spacing/less-visible dividers (§G), tautology/filler/eyebrow ban with build examples (§H), and the **Living rules — compulsory update protocol** (this section). Rewrote `references/design-system.md` with canvas, real-token quick table, rounded-shape scale, spacing/alignment reference and the before→after copy table.
- **1.2.0 (2026-12-21)** — Previous pass: 4-tab bar (Home, Library, Quizzes, Profile; Past Questions served from Home), universal icon size `ICON_SIZE=20 / ICON_STROKE=2.2`, heavier type, 5-per-page exam, history-aware back, profile/account + inline settings + avatar upload + download folder.
- **1.1.0 (2026-12-21)** — Project-local skill created from the Hermes `mobile-first-web-app` skill with KSBSA-specific references.
- **1.0.0 (2026-12-20)** — Initial build rules (standalone app, tokens, shell, sheets, quizzes, profile).

## References

- [Design system — canvas, colour roles, icon ban/size, type, shape, spacing/dividers, copy examples, tokens](references/design-system.md)
- [Routes, data and screen rules](references/screens.md)
- [Shell, tab bar, TopBar/back, sheets, theme switch, fonts, hero](references/sheets-and-shell.md)
- [Quiz module and 5-per-page exam](references/quiz-module.md)
- [Downloads, accounts and inline settings](references/downloads-accounts.md)
- [Phone-frame preview](references/phone-frame-preview.md)
- [Colour roles reference](references/colour-roles.md)
- [Download folder native bridge summary](references/download-folder.md)
- [Shared brand rules — unified student app + admin desk principles](references/shared-brand-rules.md)
- [Detail register — every micro-rule, exact value, string, key, rejected ideas](references/detail-register.md)
- [QA checklist and pitfalls](references/qa-checklist.md)
- Project docs: `../../../DESIGN.md`, `../../../README.md`, `../../../docs/download-folder.md`
