# QA, Build and Portable Workflow Checklist

## 1. Commands

```bash
cd mobile
npm install                 # standalone (deps declared in mobile/package.json)
npm run dev                 # http://127.0.0.1:5174  (strict port, host 127.0.0.1)
npm run typecheck           # tsc -p tsconfig.json --noEmit
npm run build               # typecheck + vite build → dist/
npm run preview             # http://127.0.0.1:4174
```

Fallbacks when `mobile/node_modules` is absent and the parent repo supplies deps (`.bin` shims missing):
```bash
node ../node_modules/typescript/bin/tsc -p tsconfig.json --noEmit
node ../node_modules/vite/bin/vite.js build
node ../node_modules/vite/bin/vite.js            # dev server on 5174
```

Env: `.env.example` lists `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (or `…_ANON_KEY`) — optional quiz-submission mirror. Proxy target override `VITE_API_ORIGIN`; baked API base `VITE_API_BASE`. Dev proxies `/api` and `/coursematerial` to `https://ksbsamaterials.vercel.app`.

Preview params: `?theme=light|dark|dark-b|system` forces appearance; `?mobile` forces the phone layout on desktop; desktop ≥ 820×620 renders inside the iPhone frame.

## 2. Gates before saying "done"

1. `tsc -p tsconfig.json --noEmit` → clean.
2. `vite build` → clean (chunk split: quiz pages lazy; quiz data ~400 kB in its own chunk).
3. Visual pass at **320×700, 393×852, 768 wide, 1280×800** in **light and dark**:
   - no horizontal overflow at 320: `document.documentElement.scrollWidth === window.innerWidth`;
   - tab labels do not overflow (`[...document.querySelectorAll('.tab-label')].every(l => l.scrollWidth <= l.clientWidth + 1)`);
   - every icon is 20×20 with `stroke-width="2.2"` except the tab bar (22) and illustrations ≥ 28.
4. Interaction pass (below).
5. Docs updated: `DESIGN.md`, `README.md`, this skill + references, `docs/screens/` captures.
6. **Living rules gate (compulsory):** every new rule, user correction, rejection, token, component, route, pitfall — **and every micro-detail** (label, string, px value, threshold, key, rejected idea) — learned during the task is written into `SKILL.md` / the matching `references/*.md` / `references/detail-register.md` (and `DESIGN.md`/`README.md` when behaviour changed); `version:` bumped and a dated line added to the `Rules changelog` in `SKILL.md`. The six themes are examples, not the list. If nothing new was learned, no changelog entry is needed — but never skip the check.

## 3. Browser verification recipes (harness-agnostic)

Rules for any driver (Browser Use / Playwright / DevTools):
- Use a dedicated dev port (5174). Re-apply viewport metrics and colour-scheme emulation after every full navigation, then reload and wait for content before asserting.
- Wait for sheets: `.sheet-panel[data-open="true"]` (≈ 1.3–2.2 s after click; entrance is gated by one `requestAnimationFrame`).
- Batch file edits separately from capture batches (Vite HMR reloads and closes sheets mid-run).
- For the exam screen, enable focus emulation (`Emulation.setFocusEmulationEnabled`) and bring the page to front so the anti-cheat shield does not trigger in a background/headless tab; click `Resume quiz` if it appears.
- One screenshot path is overwritten by the next capture — copy each capture immediately into `docs/screens/`.
- If the harness daemon fails with a locked `.port` file, switch to a fresh named session instead of retrying.

### Shell & navigation checks
- Home: header has logo + one Search circle; no avatar button. Tab bar = `Home | Library | Quizzes | Profile`.
- Home → course row → `TopBar` back → `/`. Course → lecturer link → back → course. Direct deep link `/course/corporate-governance` → back → `/library` (parent fallback, because history idx is 0).
- Search back circle uses the same history guard.
- `/profile/settings` redirects to `/profile`.
- Past Questions is reached from the Home quick card (`a[href="/past-questions"]`) and shows the Past Questions page; tab bar has no Past Questions tab.

### Library, file sheet, downloads
- Open a `.file-row` → `.sheet-panel[data-open="true"]`; footer SVGs are 20×20 (`[20,20]` × Download/Share/Copy) — if they render ~8px the `.btn-circle` fix was lost.
- Filter sheet: select filters → `Show N files` updates → list filters; Reset clears.
- Select mode → check rows → dock shows count/size → `Download ZIP` → toast (`N files zipped` / `File ready` / `Saved to <folder>`).
- Download folder: see `downloads-accounts.md` §4 for the bridge-mock and picker-stub tests.

### Exam (5 questions per page)
1. Clear `ksb_exam_*` keys, open `/quiz/business-math-part-1?theme=light`.
2. Check-in prefills full name + reference from the local profile; accept consent; `Start quiz`.
3. Assert `5` sections (`section[aria-label^="Question"]`), header contains `Questions 1–5 of 60` (or the quiz's total).
4. Answer Q1 → `1 answered`. `Next` → `Questions 6–10 of 60`, first section `Question 6`. `Prev` → back to `Questions 1–5 of 60` with Q1 still `aria-pressed="true"`.
5. Opener button `Questions 1–5 of N` → grid of `N` `.nav-tile`s → tile `27` → `Questions 26–30 of 60`.
6. `Finish` (last page) / `Submit` → submit sheet → confirm → result → `Review answers` → review sheet → `/quizzes/results` lookup and row tap.
7. Last page dock shows `Finish`; first page `Prev` is disabled.
8. On level chooser: `Level 100`, `Level 200`, `Level 300` (`No quizzes yet`); empty semester list shows `EmptyState` with `All levels`.

### Profile / account
- `/profile` signed in (preview account on fresh storage): identity tile, `Edit profile`, `My results` (`No attempts yet.` + `Browse quizzes` or stats strip when `ksb_exam_submissions_v1` has records), Settings (`Appearance`, `Download folder`), `About`, `Sign out`.
- Edit profile: change name/email/level/reference → save → toast `Profile updated`; quiz check-in then prefills the new values.
- Upload photo: canvas → `File` → `DataTransfer` → change event; stored `photo` is `data:image/jpeg;base64,…` (~5–15 KB); avatar `<img>` appears. `Edit profile` → `Remove photo` clears it while keeping text fields. Saving text edits keeps the photo.
- Sign out: confirm sheet → signed-out tile (`Sign in`, `Create account`, Settings, About). Creating an account signs back in and clears the signed-out flag.
- Theme: Settings segmented → `dark` sets `data-theme="dark"` (computed `--muted` `#a6a299`, panel radius 20px); `dark-b` sets `data-theme="dark-b"` (computed `--muted` `#96928a`, `--list-radius` 16px); reload keeps the choice; under emulated dark OS, `?theme=light` must stay light and `system` (no attribute) must be Dark A, not B.
- Stats strip test: seed `localStorage['ksb_exam_submissions_v1']` with two records (different `courseSlug`, percentages 60 and 80) → strip reads `2 / 2 / 70%`.

## 4. Reference captures (`docs/screens/`)

`01-home`, `02-library`, `03-file-sheet`, `04-past-questions`, `05-course`, `06-lecturer`, `07-quizzes`, `08-quiz-semesters`, `09-quiz-list`, `10-quiz-checkin`, `11-quiz-exam`, `12-quiz-result`, `13-quiz-review`, `14-quiz-results`, `15-profile`, `16-about`, `18-profile-edit`, `19-profile-signed-out`, `20-profile-photo`, `21-profile-stats` (393×852, light, dpr 2). Re-capture any screen whose layout, icon sizing or typography changed.

## 5. Common pitfalls

- **Tiny icons in circular footer buttons** — `w-12 px-0` on `.btn` loses to unlayered `.btn` padding and flex shrinks the SVG to ~8px. Use `.btn-circle` (48px, `padding: 0`, `flex-shrink: 0`).
- **Unlayered component CSS beats Tailwind utilities.** Any `.btn`/`.btn-sm` override must come from a class defined after `.btn` in `index.css`, not a utility.
- **Re-using `--surface-2` for row hover** is invisible on the grey tile in light (same hex) — use `color-mix(in srgb, var(--ink) 4–6%, var(--tile))`.
- **Forced light under system dark** needs the trailing `:root[data-theme="light"]` block; `@theme inline` is mandatory in Tailwind v4.
- **Editing profile text wipes the avatar** unless `handleSaved` merges the existing `photo`.
- **Hard-coded `backTo` navigations** teleport users; always `navigate(-1)` when `history.state.idx > 0`.
- **Adding a tab without resizing the grid** breaks the bar: update `grid-template-columns: repeat(N, 1fr)`, padding and label clamp together. Four tabs only: Home, Library, Quizzes, Profile.
- **Brand poster belongs on About** (`/profile/about`), not the user profile; the profile is the student account.
- **No fake data**: use the real API; when a quiz level/semester has no records, show the empty state.
- **Sheet focus effect depending on `onClose`** re-runs and steals focus — hold `onClose` in a ref.
- **Portaling sheets to `document.body`** escapes the device frame — render inside `.app-root`.
- **HMR during capture** wipes sheet/selection state — do edits in their own batch.
- **Git boundary**: everything lives under `mobile/` (untracked `?? mobile/` in the resource-portal repo); the web app `src/`, `worker/` and admin changes belong to other sessions — don't edit them from a mobile task.
