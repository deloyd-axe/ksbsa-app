# Detail Register — every small rule, so nothing is forgotten

This register exists because the six theme examples (icon colourisation, clean canvas, real tokens, rounded edges, tautologies/fillers/eyebrows, alignment/spacing/dividers) were **examples, not a closed list**. No detail is too small to record. When you change or learn *any* micro-decision — a label, a colour value, a padding number, a radius, a placeholder, a toast string, an easing, a threshold, a key name, a z-index — update this register in the same commit (see `SKILL.md` → Living rules). If something is not written here or in the other references, treat the code as the only truth and write it down.

## 1. Numbers that repeat everywhere (memorise these)

| Value | Token / source |
| --- | --- |
| Page gutter | 20px (`px-5`) — headings, panels, sheet body, sections |
| Row inset inside panels | 14px (`--row-x`), vertical padding 16px |
| Course row min-height / file row min-height | 72px / 76px |
| Icon size / stroke (UI) | 20px / 2.2 (`ICON_SIZE`, `ICON_STROKE`) |
| Tab-bar icon | 22px / stroke 2.2 |
| Bar icon button | 44×44 circle (`.icon-btn`, `.icon-btn-fill`) |
| Footer icon button | 48×48 circle (`.btn-circle`) |
| Row download button | 40×40 circle (`.file-dl`) |
| Button height | 48px (`.btn`), 40px (`.btn-sm`, `.text-btn`), 44px exam dock buttons (`h-12`) |
| Input height | 48px (`.field-input`, `.search-field`) |
| Chip height / segmented item height | 38px / 36px (track padding 4px) |
| Radii | pills 999, inputs 16, cards/panels/options 20, rows 16, hero 28, poster 24, sheets 32 (top), toast 18, nav-tile/review-option/skeleton 14, selection dock 24 |
| Safe areas | `env(safe-area-inset-*)`; framed: `--safe-top: 64px`, `--safe-bottom: 20px` |
| Tab page heading top padding | `calc(var(--safe-top) + 10px)` |
| Content after tab heading | `mt-4` (16px) |
| Section gap | `mt-6` (24px) |
| Toast duration | 2600ms |
| Sheet close unmount delay | 300ms (`CLOSE_MS`) |
| Sheet dismiss thresholds | drag > 120px or velocity > 0.55 px/ms; upward rubber-band ×0.3 |
| Exam questions per page | `QUESTIONS_PER_PAGE = 5` |
| Timer warning thresholds | ≤ 5 min warn, ≤ 1 min critical |
| z-index | tab 30, selection dock 40, status bar 45, frame image 50, sheet 70, home indicator 80, toast 90 |
| Frame | 420×864 CSS px; logical 393×852; framing at min-width 820 & min-height 620 |
| Phone column cap (non-framed) | `min(100vw, 480px)` |
| Toast offset | `bottom: calc(var(--safe-bottom) + 84px)`, max-width `calc(100% - 40px)` |
| Selection dock offset | `inset-x-3` (12px), `bottom: calc(var(--safe-bottom) + 72px)` |

## 2. Colour micro-rules

- **Appearance modes:** System (OS light/dark → our own Light / our Dark A), Light, Dark A (our own dark), Dark B (admin desk's dark palette). Segmented labels exactly `System`, `Light`, `Dark A`, `Dark B`; `data-theme` = absent (system) | `light` | `dark` | `dark-b`; `?theme=` accepts `system|light|dark|dark-b`.
- **Dark B values** (`:root[data-theme="dark-b"]`): paper `#0E1014`, surface/tile `#171A20`, surface-2/field `#1D2129`, stage `#07080B`, ink `#F3F1EA`, ink-2 `#C9C5BA`, **muted `#96928A`** (Dark A `#A6A299`), blue `#2F6FE0` / press `#2559B8` / tint `#16233A` / ink `#7FB0FF`, danger `#FF8A80`, success `#6FD3A0`, **panel radius 16px** (Dark A 20px), hairline borders/dividers (`--line`), logo filter invert. Warn chips in Dark B: warn bg `#2A2114` text `#E4B36C`; critical bg `#2C1A19` text `#FF8A80`.
- System dark media selector must be `:root:not([data-theme="light"]):not([data-theme="dark-b"])` so Dark B (and forced Light) are never overwritten by the OS preference. `ExamWatermark` counts `dark-b` as dark.

- Canvas light `--paper #FDFDFC`, `--surface #FFFFFF`, `--tile #F6F7F9`, `--field #F2F3F5`, `--surface-2 #F6F7F9`, `--stage #EFEFEC`. Dark: `#0E1014`, `#171A20`, `#171A20`, `#1D2129`, `#1D2129`, `#07080B`.
- Text: `--ink #15171C` / `#F3F1EA`; `--ink-2 #3F3D38` / `#C9C5BA`; `--muted #5C584F` / `#A6A299` (never the old `#6E6A60`/`#96928A`).
- Accent: `--blue #004AAD` (press `#003A88`) / `#2F6FE0` (press `#2559B8`); `--blue-tint #E7EFFA` / `#16233A`; `--blue-ink #004AAD` / `#7FB0FF`.
- Neutral control fill: `--control-bg color-mix(in srgb, var(--ink) 7%, var(--tile))` (≈ `#E6E7E9` light / `#26292E` dark), `--control-bg-hover` 10%, `--control-bg-press` 14%.
- Hairlines: `--line rgba(21,23,28,.05)` / `rgba(243,241,234,.10)`; `--line-strong rgba(21,23,28,.10)` / `.18`. Light grouping tokens `--divide`, `--card-border`, `--list-border` = `transparent`; dark = `var(--line)`.
- Status: `--danger #B3261E` / `#FF8A80`; `--success #1F7A4D` / `#6FD3A0`.
- Timer warn chip: bg `#FDF1DC`, text `#8A5408`; critical: bg `#FBE4E2`, text `#B3261E`, `timer-blink 1s steps(2,start)` (blink removed under reduced motion). Wrap bar uses the same two pairs.
- File-type logos (`FileTypeIcon`, 36px in rows / 48px in sheet): PDF reds (`#D93025`, `#A50E0E`, `#F28B82`), Word blues (`#2B7CD3`, `#1F6EC4`, `#185ABD`, `#103F91`), PPT oranges (`#F37B54`, `#ED6C47`, `#C43E1C`), other blues/greys (`#6E6C64`, `#B5B2AA`). These are the only non-state colours outside the poster.
- Selection / states allowed to use blue-tint: `.chip[aria-pressed="true"]`, `.segmented-item[aria-selected="true"]`, `.file-row[data-selected="true"]`, `.quiz-option[aria-pressed="true"]`, `.nav-tile[data-state="answered"]`, `.tab-icon.is-active`, FilterSheet selected card, focus rings, `::selection`.
- Timer pill padding: 0 2px normally, 0 12px in warn/critical (`height 36px`, radius 999, 13.5px/700 tabular).
- Row hover/active: `color-mix(in srgb, var(--ink) 4%, var(--tile))` hover / 6% active. Never `--surface-2`.
- Focus: `outline: 2px solid var(--blue); outline-offset: 2px` on `:focus-visible`; fields switch to `--surface` + blue border + `0 0 0 3px var(--blue-tint)` ring.
- Poster disc: flat `#0B3E8C`, 200px, right -40, top -30 (no gradients).

## 3. Type micro-rules

- Status bar time: 15px/700, -0.01em, tabular. Toast text 13px/600, line-height 1.3. Warn bar 12.5px/600. Quiz timer 13.5px/700.
- Screen title 27/750; display-title 20/750; section-title 17/700; sheet title 19/700 display; `.course-title` 16/650; `.file-title` 15.5/650; meta 13/600; `.course-code` 13/800 display; `.btn` 16/700; `.btn-sm` 15/700; `.text-btn` 14/700; segmented/chip 14/600 (selected 700); inputs 16/550; `.field-input` 16/550; exam prompt 18/600 (-0.012em); `.quiz-option-text` 15.5/550 (selected 600); `.quiz-option-letter` 13.5/750; `.nav-tile` 13/600 (states 700); `.review-option` 14/1.42; tab label `clamp(10px, 2.8vw, 11px)`/600 (active 700); empty-state title 15/600; hint 13px muted; profile name 22px display bold (-0.03em); stats value 20px display extrabold; stats label 12.5px muted.
- Faces: Onest = every UI surface; Nunito Sans = screen titles, page headings, sheet titles, course/lecturer titles, campaign wordmark (900), course/quiz codes (800), level labels in choosers (19px display), result score (≈56px display).
- Sentence case everywhere; uppercase only in poster wordmark and file-type logos. Tabular numerals: timers, counts, scores, references, dates-in-lists.

## 4. Icon micro-rules

- All lucide icons: `size={ICON_SIZE}` (20) + `strokeWidth={ICON_STROKE}` (2.2) — includes icons inside buttons, toasts, alerts, sheet close (X 20), chevrons (20), Download/Share/Copy (20), Clock (20), LayoutGrid (20).
- Exempt: tab bar 22; large illustrations (`EmptyState` 30, `Lock` 30, `CircleAlert` 30, `TimerOff` 32, `ShieldAlert` 36, signed-out `User` 30 — all at `ICON_STROKE`); checkbox ticks (`FileRow` Check 14/3, QuizPage consent Check 13/3); AnswerReview marks Check/X/Minus 14/2.6; `DeviceStage` Signal/Wifi 15/2.2, BatteryFull 21/1.6; `FileTypeIcon` logos.
- `.btn-circle { width: 48px; flex-shrink: 0; padding: 0 }` added after `.btn-block`; use it with `.btn.btn-secondary` for icon-only footer buttons. Never `w-12 px-0`.
- Small round icon buttons: home/search bar circles `.icon-btn` 44 (`--field` fill); home search submit arrow 32px blue circle (shown only when query non-empty); SearchPage clear button 32px; ResultsPage clear button 28px; profile camera badge 28px (`bg-surface`, hairline border, `Camera` 20px); selection dock close 40px circle (`text-paper/70`); Sheet close `.icon-btn` -mt-2 -mr-2.
- Icons never get tinted plates or colour except the allowed state list (design-system §1.2).

## 5. Shell, bar and frame micro-rules

- Home bar: `padding: calc(var(--safe-top) + 8px) 16px 4px 20px`; `min-height: calc(var(--safe-top) + 58px)`; logo `height: 26px; width: auto` with `filter: var(--logo-filter)`; actions gap 8px; one Search circle.
- TopBar: `grid-template-columns: 44px 1fr 44px`, gap 8, padding `calc(var(--safe-top) + 8px) 16px 4px`, min-height `calc(var(--safe-top) + 58px)`; title 16/700, centred, ellipsis; right slot right-aligned.
- Tab bar: `repeat(4, 1fr)`; padding `6px 8px calc(6px + var(--safe-bottom))`; bg `color-mix(in srgb, var(--paper) 94%, transparent)` + blur(20px) saturate(1.4); border-top `--line`; shadow `0 -4px 18px rgba(15,20,30,.035)`; `.tab-item` min-height 48, padding 4px 0, gap 2; `.tab-icon` 56×28 pill, active `--blue-tint`/`--blue-ink`, press `scale(.94)`; labels as above.
- Pushed screens live outside `AppShell` (no tab bar): `/search`, `/course/:slug`, `/lecturers/:id`, `/profile/about`, `/quizzes/results`, `/quizzes/:level`, `/quizzes/:level/:semester`, `/quiz/:slug`. Inside shell: `/`, `/library`, `/quizzes`, `/past-questions` (no tab), `/profile` (tab). `/profile/settings` → `<Navigate to="/profile" replace />`. Catch-all `*` → `/`.
- Frame: `FRAME_W 420`, `FRAME_H 864`, `LOGICAL 393×852`, inner scale `min(screenW/393, screenH/852)`, outer scale `min(1, (stageH-40)/864, (stageW-40)/420)`, min 0.45; screen radius 48px; frame image `pointer-events: none; z-index: 50`.
- Drawn status bar: height 64, padding `32px 26px 0`, time left 9:41, icons right gap 5, `pointer-events: none`, z 45.
- Home indicator: 134×5, bottom 8px, centred, radius 999, `--ink` at 0.85 opacity, z 80.
- Non-framed wrapper: `.mobile-stage` flex-centres on `--stage`; `.mobile-viewport` `width: min(100vw, 480px); height: 100%; transform: translateZ(0)` (creates containing block for fixed sheets/docks/toasts).

## 6. Sheet, dock, toast micro-rules

- Sheet root fixed inset 0, z 70, column justify-end; backdrop `rgba(10,12,16,.45)` + blur 2px, opacity 0→1 200ms, `touch-action: none`.
- Panel: `max-height: 88%`, `--surface`, radius `32px 32px 0 0`, `--shadow-sheet`, `translateY(100%)` → `0` over 280ms `--ease-drawer`, `padding-bottom: var(--safe-bottom)`; `[data-dragging="true"]` → `transition: none`.
- Grabber: padding `10px 0 4px`, span 40×5 radius 999 `--line-strong`; `touch-action: none`; pointer capture; `user-select: none` on title.
- Head padding `4px 20px 12px`; close X button; body `overflow-y: auto; overscroll-behavior: contain; padding: 0 20px 16px`; hidden scrollbar; foot `display:flex; gap:10px; padding:12px 20px 16px; border-top:1px solid var(--line); background: var(--surface)`; footer buttons `flex-1` primary/secondary.
- Behaviour: one `requestAnimationFrame` to enter; Escape closes; focus moves to close button on open and restores on close; `onClose` held in ref; `aria-modal`, `role="dialog"`, `aria-labelledby` title id; the sheet keeps the last item during close animation.
- Dock (exam/course bottom): padding `10px 20px calc(10px + var(--safe-bottom))`; bg paper 94% + blur(18px) saturate(1.3); border-top `--line`.
- Toast: `padding: 10px 16px; border-radius: 18px; background: var(--ink); color: var(--paper); font-size: 13px; font-weight: 600;` gap 8; icon CheckCircle2 (success) / AlertCircle (error) 20px ink-inverted colour; `toast-in 200ms` from translateY 8px scale .98; `role="status" aria-live="polite"`; auto-dismiss 2600ms.
- Selection dock: fixed inset-x-3, z 40, bottom `calc(var(--safe-bottom) + 72px)`; bar `rounded-[24px] bg-ink px-4 py-3 text-paper gap-3`, shadow `0 14px 36px -12px rgba(10,14,22,0.55)`; count + size tabular; primary `Download ZIP` (paper bg, ink text); close X; busy state swaps to spinner + `current/total · title` + 4px progress track; phase text `Building ZIP…`; stays mounted 800ms after completion.
- Skeletons: static `--field` blocks at 14px radius (no shimmer loop).
- Selection dock / tab bar spacing: dock floats just above the tab bar (72px + safe-bottom).

## 7. Controls micro-rules

- `.btn`: inline-flex, gap 8, height 48, padding 0 20, radius pill, 16/700, -0.005em; disabled opacity .55; active `scale(.97)`. `.btn-primary`: solid blue + `#fff`; hover/press `--blue-press`. `.btn-secondary`: `--control-bg` + ink; hover `--control-bg-hover`; active `--control-bg-press`. `.btn-sm`: height 40, padding 0 16, 15px. `.btn-block`: width 100%. `.btn-circle`: 48 wide, padding 0.
- `.text-btn`: height 40, padding 0 16, 14/700, radius pill, `--control-bg` + ink; active `scale(.96)` + `--control-bg-press`.
- `.icon-btn`: 44×44 circle, ink; active `scale(.94)`; `.icon-btn-fill` `--field` fill, active mix 7% ink.
- `.segmented`: `--field` pill track, padding 4, grid; `.segmented-item` height 36 pill, 14/600 muted, selected `--blue-tint` + `--blue-ink` 700, active `scale(.98)`.
- `.chip`: height 38, padding 0 14, pill, `--field`, border transparent, 14/600 `--ink-2`; pressed `--blue-tint` (text inherits `--blue-ink` via class usage); active `scale(.96)`.
- `.search-field`: height 48 pill, padding 0 16, gap 10, `--field`, border 1px transparent, icon `--muted`; input 16/550 ink, placeholder `--muted` at 0.9 opacity; `:focus-within` → `--surface` + `--blue` border + 3px tint ring.
- `.field-input`: height 48, padding 0 16, radius 16, `--field`, transparent 1.5px border, 16/550; placeholder muted 0.85 opacity; focus surface + blue border + 3px tint ring. Invalid fields get `aria-invalid="true"`; error message 13px 500 `--danger` under the field.
- Filter option cards: 48px tall, radius 16; selected `border-blue bg-blue-tint text-blue-ink` + Check 20px; unselected `bg-field` no border; live `Show N files` primary label; Reset secondary.
- Avatar: 80px circle (`--control-bg` + initials display 26/800, or `object-cover` photo), camera badge 28px at right/bottom 0.
- Checkboxes (select mode / consent): 22px (FileRow) / 24px (consent) circles, border 2px `--line-strong`, checked blue fill + white Check; consent uses peer classes (`peer-checked:*`, focus ring 2px tint).

## 8. Feature micro-rules worth remembering

- Home search placeholder: `Search courses, files, past questions`; Search page placeholder `Courses, files, past questions`; Library `Title or course code`; Past Questions `Course or year`; Results `Name, reference or receipt ID`.
- Home quick cards: 2-column grid gap 12, card padding 16, icon + title + one-line meta; card press `scale(.985)`.
- Library filter button: 48×48 circle `--field`, ink icon, blue count badge when filters active; tapping opens FilterSheet.
- Course bulk label: `Download all N files (.zip)`; singular `1 file`.
- Quiz check-in: consent text `Start the timer now — it does not pause.`; meta line `N questions · duration · attempts`; primary `Start quiz` (busy: `Starting…`).
- Exam header: code left; right group = timer + `Submit` (`.btn-sm`); progress opener `Questions 1–5 of N` (or `Question 1 of 1`) + LayoutGrid 20; right `n answered` 13 muted; track width = `Math.round(pageEnd / total * 100)%`; warn bar messages `5 minutes remaining.` and `Less than 1 minute left. Submit before 00:00.`.
- Exam option: letter disc 28px circle white bg + hairline border, text 13.5/750 `--ink-2`; selected: blue-tint row, blue border, blue disc white letter; option min-height 52, padding 12 14, radius 16, gap 10, stack gap 8.
- Exam grid: 5-column grid gap 8; tiles 44px tall radius 14 `--field`; current = solid blue white; answered = blue-tint; footer `Submit quiz`.
- Submit sheet: two 18px-radius tiles (`bg-tile px-4 py-3`) for answered + time left, icons ListChecks/Clock 20; amber note + `Go to question N` only when unanswered; buttons `Keep working` (secondary) / `Submit` (primary).
- Result actions: `Review answers` (primary when visible), `Retake quiz (attempt n of N)` (secondary when allowed), `Results` (secondary block); status line `Saved on this device.` or sync retry strip; receipt in blue.
- Profile strings: `My results`, `No attempts yet.`, `Browse quizzes`, `Edit profile`, `Sign out`, `Sign out?` confirm copy ("Your name, email and reference number will be removed from this device. Quiz results stay saved."), `You're signed out`, `Sign in`, `Create account`, `Saved on this device.` under the form, `Remove photo`.
- Download folder strings: `Download folder`, `Browser default`, `Device downloads`, `Choose`, `Change`, `Use browser default`, folder hints (design-system/screens), error `Couldn't open the folder picker.`.
- Toast strings: see `design-system.md` §4.3.
- Lecturer data: course `lecturer` fields and `lecturers.name` must use the official KNUST staff directory display name verbatim (e.g. `Mr. Anthony Augustine Aidoo`, `Dr. Dora Mensah`, `Dr. Enya Besa Ameza-Xemalordzo`, `Dr. Francis Kamewor Tetteh`) — the Worker links a course to its lecturer profile by case-insensitive substring, so informal spellings ("Dr. Wadie", "Dr. Anthony A Aidoo") break the badge link. Directory profiles without a published bio keep empty `bio`/`research_areas`; the page falls back to its own copy. Lecturer photos are 400×400 JPEGs at `/images/lecturers/<lecturer-id>.jpg`, mirrored in both the web portal's and this app's `public/images/lecturers/` (dev proxies `/api` through the portal but serves photos from this app's `public/`). New lecturers/courses land in `ksbsa-resource portal/migrations/00NN_*.sql`; both apps read them through the same API.

## 9. Storage / keys register

| Key | Where | Contents |
| --- | --- | --- |
| `ksbsa-mobile:theme` | localStorage | `system` \| `light` \| `dark` (Dark A) \| `dark-b` (Dark B, admin palette) |
| `ksbsa-mobile:session` | localStorage | JSON `StoredSession` (`sub`, `email`, `name`, optional `picture`, `emailVerified`, `signedInAt`) — accepted Google identity; removed on sign out |
| `ksbsa-mobile:profile` | localStorage | JSON `UserProfile` (`sub`, `fullName`, `email`, `level`, `indexNumber`, optional `photo` data URL, optional `googlePhoto` URL) — valid only when `sub` matches the session; legacy pre-auth profile (no `sub`) adopted once on matching email |
| `ksbsa-mobile:signed-out` | localStorage | **Removed** — obsolete pre-auth flag, cleaned on next save/clear |
| `ksbsa-mobile:download-folder` | localStorage | chosen folder name |
| `ksbsa-mobile` → `handles` → `download-folder` | IndexedDB | `FileSystemDirectoryHandle` |
| `ksb_exam_session_v1:<slug>` | localStorage | active/submitted exam session |
| `ksb_exam_submissions_v1` | localStorage | array of `SubmissionRecord` |
| `ksb_exam_config_v1` | localStorage | course attempt config |
| `ksbsa-mobile:recent-searches` | localStorage | JSON array of last 6 search terms, newest first, case-insensitive dedupe (SearchPage `RECENT_KEY`) |

## 9b. Auth micro-rules (Google sign-in gate)

- **Env:** `VITE_GOOGLE_CLIENT_ID` in `.env.local` (ID from the project `.env.txt` `Client_ID`; public value). Client **secret** never in any `VITE_*` var or file under `src/`/`public/`. `.env.local` gitignored.
- **GIS token client:** script `https://accounts.google.com/gsi/client` (tag id `google-identity-services`, one instance, module-level promise that resets on error); `google.accounts.oauth2.initTokenClient({ client_id, scope: 'openid email profile', ux_mode: 'popup', callback, error_callback })` → `requestAccessToken({ prompt: 'select_account' })`; profile from `https://openidconnect.googleapis.com/v1/userinfo` (Bearer); require `email_verified === true`, non-empty `email` + `sub`.
- **Account model:** Google `sub` = account. `ksbsa-mobile:profiles` = `Record<sub, UserProfile>`; `ksbsa-mobile:profile` = active mirror. `signOut()` clears only `ksbsa-mobile:session` — profile survives; returning account skips onboarding; a different account gets its own onboarding + slot. `RequireAuth` gates on `session` and `profile` (matched by `sub`).
- **Gate & routing:** public route `/sign-in` only. `RequireAuth`: no session → `Navigate("/sign-in", { replace })` (no return state); session with no profile for its `sub` → `Navigate("/", { replace })` when not already at `/`, then `CompleteSignup` renders at `/`; else `Outlet`. `SignInPage` redirects any session → `/`. `CompleteSignup` calls `navigate('/', { replace: true })` on submit. `*` → `/`. Rule: signing in / signing up always lands on Home, never Profile.
- **Top half (sign-in):** flat `#004AAD` (the portrait poster ground; no gradient, no logo row). `.auth-slide` stacked absolute, `data-active` opacity/translateY(6px→0), 460ms. Auto-advance **4800 ms**; paused under `prefers-reduced-motion`; dots bottom 40px (6px `rgba(255,255,255,.5)`; active 20px `#fff` pill; container `drop-shadow(0 1px 2px rgba(0,24,70,.5))`). Copy offsets: slide 1 `safe-top + 36px`; slides 2 & 3 `safe-top + 108px` (title top = disc top edge, 172). Logo `.auth-logo` on slides 2 & 3: `/images/ksb-logo-horizontal.png`, `left:24px; top: calc(var(--safe-top) + 14px); height:22px; z-index:3; filter: brightness(0) invert(1)`.
  - No eyebrow rows and no sticker on the slides (removed 2026-12-21).
  - Slide 1 `--portrait`: wordmark `KSBSA PRESIDENT` / `HOPEFUL '27` absolute top `calc(var(--safe-top) + 36px)`, uppercase display 900 `clamp(25px,7vw,30px)` lh 1.02; `/images/vp-portrait.png` absolute bottom-centre `height: 70%` width auto → head ~26px below the wordmark; nothing else.
  - Slide 2 `--student`: title `All your course material in one place!` — one flowing sentence, `text-wrap: balance`, uppercase display 900, `z-index: 1`; bright-light art: `.auth-burst--student` (radial glow `rgba(255,255,255,.32)` + `repeating-conic-gradient` rays `.3` 2.6°/11°, mask holds to 44% at .72 alpha then fades to 74%; `right:-104 top:6 420px`), `.auth-disc--student` (`right:-80 top:172 300px #0b3e8c`), 4-point `.auth-spark` stars (`--a` right 28 top 78, 20px; `--b` left 26 top 250, 12px; fill white); cut-out `/images/auth-student.webp` (662×820 RGBA) `right:-104px bottom:0 height:72.5%` with `z-index: 2` — she sits **on top of** the title text and bleeds off the right edge; line 1's tail tucks behind her hair, lines 2–3 stay clear.
  - Slide 3 `--papers`: right-aligned title `Every past / question`; sub `sorted by course / and semester` (15/500 white .86, right-aligned); `.auth-print` (`left:-18px bottom:74px width:244px; padding 8px 8px 10px; radius 6px; rotate(-5°); shadow 0 20px 36px -16px rgba(0,18,56,.6)`) with `/images/auth-papers.webp` (900×396, ground `#004AAD`); `.auth-seal` (`left:190px bottom:148px 74px` white circle, `SEM 1` / divider / `SEM 2`, display 800 10.5, rotate 8°); `.auth-disc--papers` (`left:-72 bottom:-70 250px`); `.auth-rings--papers` (`right:-88 bottom:-94 236px`, 1px white .32 + inner rings at 34/68px inset white .22); second tilted print `.auth-print--sheet` (`left:26px; top:198px; width:152px; padding 7px 7px 9px; rotate(5deg)`) with `/images/auth-sheet.webp` (860×642; generated answer-sheet still-life, ground `#004AAD`); sparks `--d` (right 26 top 76, 18px) and `--e` (right 56 bottom 162, 14px).
  - Title: display 900 uppercase `clamp(27px,7.6vw,32px)` lh .97 ls −0.02em. White shapes (seal) use ink `#15171c` text in both themes.
  - Image rule: any editorial photo on the `#004AAD` stage must have its background normalised to exact `#004AAD` (or true alpha) so edges vanish against the flat stage.
  - Onboarding compact stage: `.auth-stage--compact` (flex centre, `padding: calc(var(--safe-top) + 30px) 24px 48px`), `.auth-kicker` pill (`Welcome`, white 12% + 18% border, 12/600), `.auth-compact-title` (`ONE LAST STEP`, display 900 `clamp(30px,8.4vw,36px)`), `.auth-burst--compact` (320px, centred), `.auth-spark--c` (right 40 top 96, 16px).
- **Bottom panel:** surface, `margin-top: -24px`, 32px top corners, 24px padding. `Welcome` badge (`--field`, `--ink-2`, 12/650, 5px 11px, pill) → display heading 26/750 `Sign up to KSBSA` (default) ⇄ `Sign in to KSBSA` → 50px blue Google pill (white 22px circle + 14px G mark; `Sign up with Google` ⇄ `Sign in with Google`; busy `Signing up…` / `Signing in…`; press `scale(.975)` + `--blue-press`) → error 13/600 `--danger` → switch line `Already have an account?` + `Sign in` ⇄ `New to KSBSA?` + `Sign up` (14/500 muted + 14/700 `--blue-ink`) → alt row `Need help?` + flat blue text link `Contact` — no icon (hairline top divider, 36px min-height).
- **No longer on the sign-in screen:** sub line, `or` divider, "Open the website without an account" link, legal line, gradient/tone discs/rings/watermark/kicker/title/sub in the stage.
- **Signup compact stage:** flat `#004AAD`, centred `Almost there` kicker pill (white 12% + 18% border, 12/600) + 40px/800 display `Your account`.
- **Legacy migration:** old `ksbsa-mobile:profile` without `sub` + matching email → adopted into the account profile (level, indexNumber, photo), then Google `googlePhoto` added.
- **Sign-out strings:** sheet `Sign out?` — `Sign in again with Google to get back in. Your profile and quiz results stay on this device.`; toast `Signed out`; `disableAutoSelect()` called; session cleared, profile kept.
- **Edit strings:** title `Edit profile`; `Full name` input (min 2 chars, error `Enter your name.`), read-only `Email` row + caption `Email comes from your Google account.`, `Level`, `Reference number (optional)`, `Remove photo`, note `Saved on this device.`, footer `Cancel` / `Save changes`; toast `Profile updated`.
- **Avatar fallback order:** custom `photo` → Google `googlePhoto` → `initialsFor(fullName)`; `<img referrerPolicy="no-referrer">`.

## 10. Rejected ideas log (do not resurrect without the user asking)

- **Sign-in screen layout experiments (2026-12-21):** (1) a paper-minimal form (logo top, title, grey card with GIS button) was rejected as bland/poor; (2) an invented portrait-poster stage with its own headline/poster copy was rejected as drifting; (3) a full 1:1 copy of the admin desk sign-in (gradient stage, tone discs, rings, watermark, emblem row, kicker, 48px title, panel with sub/or/secondary/legal) was then superseded by explicit direction: top half = flat `#004AAD` with a 3-slide deck; bottom half = Welcome badge, Sign up/Sign in heading with toggle, Google button, Need-help contact. Do not resurrect the earlier layouts.

- Blue `#C4DDF5` quiz drop; grey/tinted page canvas; cream paper ground.
- Blue-tint secondary buttons / Select pills / download circles / share-copy circles / Past Questions banner.
- Tinted circle plates behind feature icons; any blue-washed icon.
- One-question-per-page exam (now 5 per page).
- Past Questions as a tab (now served from Home; 4 tabs only).
- Header avatar/profile button on Home (now Profile tab).
- Separate Settings screen (`/profile/settings` redirects to `/profile`).
- Sparse profile page (header + three rows).
- Campaign poster on the user profile (it lives on About).
- Old muted greys `#6E6A60`/`#96928A`; old `--ink-2` mismatch.
- Duplicate course-code line / semester chips / lead lines / "Choose a level" prompts / eyebrows / FAQ blocks / placeholder WhatsApp number.
- `w-12 px-0` icon buttons (use `.btn-circle`).

## 11. How to keep this register true

- When you touch a screen: grep the file for numeric values you rely on and confirm they match this register; if the code and the register disagree, fix one of them in the same change (code wins for implementation, register wins for intent).
- When the user says something in passing ("that heading feels big", "use the grey here", "why is this bold") — that is a detail: add it to the register (and to the relevant section of `design-system.md` if it is a principle) before finishing.
- Never leave a review note only in a commit message or chat. If it matters enough to fix, it matters enough to write down.


## Native shell (2.6.0)
- Native app = WebView of the live web app; only native surface is the sign-in deck (`SignInView.tsx`) — never re-implement screens in RN.
- Web `?native=1` sign-in = panel only (`.auth-page--native`); deck lives in the app on that path.
- Deep-link return: `ksbsa://auth?session=<encoded JSON>`; web→native messages `ksbsa:session` / `ksbsa:signed-out` / `ksbsa:back-root`.
- Seed keys (only when localStorage null): `ksbsa-mobile:session|profile|profiles|theme`; WebView key `sub:signedInAt`.
- StudentLevel values: `level-100`, `level-200`, `level-300`. Theme is a plain string.

## Phone-app audit (2.7.0)
- API base in production: `VITE_API_BASE=https://ksbsamaterials.vercel.app` (dev = Vite proxy).
- Public API + `/coursematerial/*`: `Access-Control-Allow-Origin: *` (vercel.json + worker).
- WebView full-bleed; never RN-pad it; boot script injects `--safe-top`/`--safe-bottom` `!important`.
- System theme in WebView = RN scheme via `data-theme` observer on `html` when attr absent.
- `window.KSBSAStorage` = SAF pick/save/share/clear; `navigator.share` via RN Share.
- Native folder label: `Device downloads`; hint: `Choose a folder to keep your files and ZIP archives together.`

## Phone polish (2.8.0)
- Viewport meta `width=393`; phones scale the whole page; shell `scalesPageToFit`.
- `--safe-top/-bottom` injected in design px = `insets × 393 / windowWidth`.
- Theme: `window.__ksbsaShell.scheme` + `ksbsa-scheme` event → page sets `data-theme`; page posts `ksbsa:theme {resolved}` → shell status bar style = resolved.
- Contacts (all platforms): WhatsApp `0509343214` → `https://wa.me/233509343214`; email `garailabs@gmail.com`.
- Download tray: `.download-tray` fixed, 14px sides, bottom `safe + 14px` (non-tab) / `safe + 78px` (tab pages), panel radius 20, progress bar 4px `--blue`, done auto-hide 4.2 s, error 8 s; row ring 20px (`dl-ring`, spin when progress 0); double-tap guard via in-flight map + active set.
- First native download opens SAF folder picker; cancel → nothing happens (no fallback download). Folder reset link hidden in the native shell (Change only).
- My results: `fetchMySubmissions` = device records + remote matched by upper-cased reference (`ilike`) else exact name with empty reference; headings `My results` / `Search results`; empty copy `No attempts yet` / `Finish a quiz and your score shows up here.`
- `api.ts` localStorage fallback keys: `ksbsa-cache:courses`, `ksbsa-cache:resources`.
- Service worker cache `ksbsa-shell-v1-{static,pages}`; assets under `/assets/` cache-first, `/images|fonts|device/` SWR.
- `.tab-item:focus-visible { outline: none }`.
