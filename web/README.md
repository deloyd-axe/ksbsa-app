# KSBSA Resource Portal — Mobile App

The student-facing app for the KSBSA resource portal: lecture materials, past questions and timed practice quizzes for KNUST School of Business, built mobile-first. The admin desk is a separate surface and does not live in this folder.

Built with React 19, TypeScript, Vite, Tailwind CSS v4, React Router and lucide-react, against the same Cloudflare Worker API as the website.

## Run

```bash
# from this folder (the app root: apps/consumer/web)
npm install          # deps are declared in package.json — one-time
npm run dev          # http://127.0.0.1:5174
```

The dev server proxies `/api` and `/coursematerial` to `https://ksbsamaterials.vercel.app` so the app runs against live data. Override with `VITE_API_ORIGIN` (proxy target) or `VITE_API_BASE` (baked API base for builds). If `node_modules` is absent and a parent repo supplies the deps, tools can be run directly: `node ../node_modules/typescript/bin/tsc -p tsconfig.json --noEmit` / `node ../node_modules/vite/bin/vite.js build`.

```bash
npm run typecheck
npm run build
npm run preview      # http://127.0.0.1:4174
```

### Workspace layout

This folder is the standalone main-user app. It sits in the shared KSBSA mobile workspace as `apps/consumer/web/`, beside `../../admin/` (admin app — reference only) and `../../shared/` (shared tokens snapshot, fonts, brand assets, phone frame). All paths written in the docs and rules are relative, so the folder can be renamed or moved without touching code. The portable design/engineering rules live in `.agents/skills/ksbsa-mobile-app/SKILL.md` (local copy) and are mirrored to the workspace-level universal skills folder `../../.agents/skills/ksbsa-mobile-app/`.

## What you see

- **Desktop (≥ 820 × 620):** the app renders inside the supplied iPhone frame (`public/device/frame.png`) at a 393 × 852 logical viewport, with a drawn status bar and home indicator. Add `?mobile` to the URL to force the full-screen phone layout.
- **Phone / tablet:** full-screen app; on tablets it is capped to a 480px phone column. Safe-area insets are honoured (`env(safe-area-inset-*)`).
- **Appearance:** follows the system setting by default (System = our own light / Dark A). Switch between System / Light / Dark A / Dark B in the inline Settings section on the Profile tab; the choice is saved. Dark B is the admin desk's dark palette (muted `#96928A`, 16px panel radius). `?theme=light`, `?theme=dark`, `?theme=dark-b` or `?theme=system` on the URL forces a mode for previews.

## Routes (main user only)

| Route | Screen |
| --- | --- |
| `/` | Home — campaign card, search, quick links, level directory |
| `/library` | Library — search, filters sheet, file list, multi-select ZIP |
| `/quizzes` | Quizzes — resume row, level choice (Level 100 / Level 200 / Level 300) |
| `/quizzes/:level` | Semester choice — Semester 1 / Semester 2 with quiz counts |
| `/quizzes/:level/:semester` | Quiz list — quizzes for that level + semester, empty state |
| `/quiz/:slug` | Quiz — check-in briefing, timed exam workspace, result, answer review, retake |
| `/quizzes/results` | Results — search by name / reference / receipt ID, on-device attempts |
| `/past-questions` | Past Questions (no tab — opened from Home) — timed quizzes card, level/semester filters, papers |
| `/search` | Search — courses + files, recent searches, level tiles |
| `/course/:slug` | Course — lecturer link, grouped materials, download-all dock |
| `/lecturers/:id` | Lecturer — profile, research areas, courses |
| `/profile` | Profile (Profile tab in the 4-tab bar) — account identity with photo upload, results stats, inline Settings (appearance, download folder), About, Sign out (signed-in and signed-out views) |
| `/profile/about` | About — campaign poster, portal description, contact, credits |

`/admin` is intentionally absent. Quizzes never redirect off-app.

## Structure

```
mobile/
  DESIGN.md                  design system, audit and screen tracker
  src/
    design/tokens.css        shared design tokens (light + dark)
    lib/                     api, types, format, bulk zip, clipboard/download
    components/              DeviceStage, AppShell, TabBar, Sheet, FileRow,
                             CourseRow, CourseDirectory, FileSheet, FilterSheet,
                             SelectionDock, CampaignCard, Toast…
    pages/                   Home, Library, PastQuestions, Search, Course, Lecturer,
                             Profile, About, Settings
    quiz/
      data/                  quiz banks + rules copied from ksbsa-exam portal
      types/exam.ts          quiz session / submission types
      lib/                   examSession, supabaseRest, examProtection, quizDisplay
      components/            ExamWorkspace, SubmitSheet, AnswerReview, ExamWatermark, QuizRow
      pages/                 QuizzesPage, QuizSemestersPage, QuizListPage,
                             QuizPage, ResultsPage
  public/
    fonts/                   brand type pairing — Onest (UI) + Nunito Sans (display), OFL licences
    images/                  KSB logo, campaign portrait, lecturer photos
    device/frame.png         supplied phone frame artwork
    manifest.webmanifest     installable web app metadata
```

## Data

The app reads the public Worker endpoints only:

- `GET /api/courses`
- `GET /api/resources`
- `GET /api/courses/:slug`
- `GET /api/lecturers/:id`

Responses are cached in memory for the session. File downloads use the existing `/coursematerial/*` stream; bulk ZIP runs in the browser with `fflate` (STORE mode). No fake or placeholder data is rendered: empty and error states show what actually happened with a retry action.

## Exam paging

The exam screen shows five questions per page (`QUESTIONS_PER_PAGE = 5` in `src/quiz/components/ExamWorkspace.tsx`): the header opener reads `Questions 1–5 of N`, the dock's Prev / Next move one page at a time and the question-list sheet jumps to the page containing the chosen question. Icons use the shared `ICON_SIZE` / `ICON_STROKE` from `src/lib/icons.ts`; back buttons return to the previous page when history exists.

## Portable design rules (project-local skill)

All the rules learned while building this app — design tokens, typography, icon sizing, colour roles, clean-interface principles, navigation, the profile/account pattern, the quiz module and the download-folder setting — are documented inside the repo at [`.\.agents\skills\ksbsa-mobile-app\SKILL.md`](.agents/skills/ksbsa-mobile-app/SKILL.md) with supporting references in the same folder. Any agent or environment that receives this folder can rebuild a matching UI from those files alone; none of the knowledge lives only in a chat session. `AGENTS.md` at the app root points every coding agent at these rules. They are **living rules**: every new rule, user correction, rejection, token or pitfall — and every micro-detail (exact values, labels, strings, thresholds, keys — see `references/detail-register.md`) — must be written into them (with a version bump and changelog line) before a task is considered done. The six themes in the skill are examples, not the list; no detail is too small to record.

## Download folder

Settings → Download folder lets the user choose where single files and ZIP archives are saved. In the web app this uses Chromium's File System Access API (`showDirectoryPicker`) with the handle persisted in IndexedDB; unsupported browsers (Android Chrome, iOS Safari, Firefox) show a platform note and keep saving to Downloads. Native Android/iOS shells plug in through `window.KSBSAStorage` — full Capacitor + SAF / document picker setup is in [`docs/download-folder.md`](docs/download-folder.md).

## Accounts

Google sign-in is **compulsory in the app** (the website stays open without an account). The app shows `/sign-in` until a Google account is accepted; a first-time account then completes "One last step" onboarding (name, level, optional reference) before entering the app. Profiles are stored per Google account on the device, so signing out and back in skips onboarding; name, level and reference number are editable in Edit profile.

- **Setup:** create `.env.local` from `.env.example` and set `VITE_GOOGLE_CLIENT_ID` (the Google OAuth **Web** client ID — public). The client secret is never used here and must not be put in a `VITE_*` variable.
- **Google Cloud Console:** in the OAuth client's **Authorized JavaScript origins** add `http://127.0.0.1:5174` (dev) and the production origin once deployed. Without it the Google popup refuses the sign-in.
- **Flow:** Google Identity Services ID-token flow (`google.accounts.id.renderButton`) → JWT checked (issuer, audience = your client ID, expiry, verified email) → session in `ksbsa-mobile:session` → profile in `ksbsa-mobile:profile` bound by the Google `sub`. Sign-out clears both and disables Google auto-select.
- **Edit profile:** name and email come from Google (read-only); level, reference number and an uploaded photo are saved on the device.
- **Native app builds:** the GIS popup flow is for browser/WebView previews. A native shell (Capacitor/Expo) needs a redirect/custom-scheme OAuth client (its own redirect URI, usually with a small server holding the client secret) — swap the provider in `src/lib/auth.ts`.

## Quizzes

The 11 quizzes (5 in Year 1, 6 in Year 2) come from `ksbsa-exam portal` and keep its rules: shuffled questions/options, wall-clock timer, 2 attempts per student, no answers disclosed until submit, 00:00 locks the submission, and the exam-protection shield. Browsing is level → semester → matching quizzes (each quiz has a `semester` field in `src/quiz/data/courses.ts`, mapped from the resource portal course records) and the lists use the same plain index rows and grey `sheet-card` panels as the course directory. The mobile UI is a first-class redesign — one question per screen, a `Prev / Next` dock, a question-grid sheet, submit confirmation, result and answer review.

Sessions and submissions are stored in `localStorage`, so the app works with no backend and shows "Saved on this device." To mirror attempts and admin settings to the quiz portal's Supabase project, copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`). Without those, Results and attempt limits work locally per browser.
