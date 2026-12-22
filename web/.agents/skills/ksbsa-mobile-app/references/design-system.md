# KSBSA Mobile — Design System Reference

> **Shared with the admin desk:** the same shape, icon, type and colour-role rules apply to `../../admin/` — see [shared-brand-rules.md](shared-brand-rules.md) for the cross-surface contract and allowed differences.
>
> **Living document.** Every rule below was learned from the user's follow-ups on this build. Whenever a new rule, correction, rejection or token is learned, update this file (and `SKILL.md` if it belongs in the constitution) **before** the task is called done — see `SKILL.md` → "Living rules — compulsory update protocol". Micro-values (exact px, strings, thresholds, keys) live in [`detail-register.md`](detail-register.md); the six themes in §1 are examples of how exhaustive the rules must be — nothing is too small to write down.

Everything visual in the app resolves to the tokens in `src/design/tokens.css` and the component classes in `src/index.css`. This file is the portable contract.

## 1. The governing principles

### 1.1 Clean interfaces (explained)

A clean interface is one where **every element has one job, the user never re-reads the same fact twice, and the layout itself explains what to do**. Concrete rules for this app:

- **One purpose per screen.** Home finds things; Library lists files; Quizzes is timed practice; Profile is the account + settings; About is the story and credits. Don't bolt settings onto About or create a second entry point for the same destination.
- **One primary action per view.** Solid blue (`--blue`) is the primary button. Everything else is a neutral `--control-bg` pill/circle with ink text and ink icons. Never two solid-blue buttons at the same level (exam dock: one primary — `Next` or `Finish`; `Prev` is neutral).
- **Hierarchy comes from type, weight and space first.** Near-white canvas, heaviest ink for titles, `ink-2` for secondary lines, `muted` for meta. Grouping comes from one soft grey tile (`--tile`) behind list panels and cards — never borders, shadows, boxes inside boxes or coloured cards.
- **Say it once.** No lead line restating a title, no eyebrow label above a heading, no prompt above an obvious control, no explanatory footer under a list, no empty-state hint repeating its title, no repeated global facts on every row (attempts, level). If the heading or the control already says it, delete the copy. (Full rules + examples: §1.9 and §4.)
- **No decorative containers.** Static labels are plain text (codes, percentages, timers, counts — never pills). Pills belong to controls: buttons, chips, segmented controls. No stat tiles, no icon circle plates, no chips rows when a back arrow or segmented control already covers it.
- **Interactions must look interactive.** Buttons are pills/circles with press feedback (`scale(.97)` + background shift). Tappable rows have a chevron/arrow at the trailing edge and a hover/press ink-mix background. Icon-only buttons are 44px/48px circles with `aria-label`. A plain image with no affordance is not a button — add a visible badge (avatar camera badge) and a hit area.
- **Back means the previous page.** `TopBar` (and custom back buttons) call `navigate(-1)` whenever history has an in-app entry (`history.state.idx > 0`), falling back to the route's parent only on deep links. Never teleport to a fixed route.
- **State survives.** Theme, profile, download folder, exam answers, current page, submissions live on the device (localStorage / IndexedDB) — reload and back never lose work.
- **Empty, loading and error are designed states.** Skeletons are static `--field` blocks (no shimmer loop). Empty = one ink icon + one plain fact sentence + optional action. Error = what failed + retry. Never fabricate data.
- **Forms are real fields.** Search is `<input>` inside `<form role="search">`. Visible labels, validate on submit with a field-level message (`aria-invalid`), neutral placeholders as examples.

### 1.2 Less decorative colour + avoid icon colourisation (explained)

Colour is a **role**, not a mood. ~90–95% of the screen is neutral paper/tile/ink. Every colour has exactly one job:

| Role | Token (real values) | Use it for | Never use it for |
| --- | --- | --- | --- |
| Primary action | `--blue` solid (`#004AAD` light / `#2F6FE0` dark) | The one primary button per view; selected quiz option letter disc & border; active-tab label (`--blue-ink`) | Static blocks, headings, feature icons |
| State & focus | `--blue-tint` (`#E7EFFA` / `#16233A`) + `--blue-ink` (`#004AAD` / `#7FB0FF`) | Selected chip / segmented item / row / filter card / quiz option, active tab pill, answered grid tile, focus ring (`0 0 0 3px var(--blue-tint)`), `::selection` | Secondary buttons, download buttons, banners, icon plates, whole panels |
| Identity / link text | `--blue-ink` | Course & quiz codes (plain text), links, receipt IDs | Icons unless they carry selection state |
| Success / danger | `--success` (`#1F7A4D` / `#6FD3A0`), `--danger` (`#B3261E` / `#FF8A80`) | Correct/wrong answer marks, form errors, destructive confirm copy, integrity notice | Fills, cards, icon tiles |
| File-type signal | `FileTypeIcon` palette (PDF red, PPT orange, DOC blue, XLS green) | The 36px file-type logo only | Chrome accents |
| Brand poster | Poster palette (`#004AAD`, white type, portrait) | Campaign card (Home) and poster (About) only | Any other screen |

**Avoid icon colourisation — colour icons only when the colour is state.** This is a hard rule:

- Feature/decorative icons (quick cards, list rows, chevrons, empty states, shield, download buttons, secondary buttons, back/search buttons, banner icons, profile icons) are **plain ink line icons** at `ICON_SIZE = 20`, `ICON_STROKE = 2.2`. Never inside a tinted circle/plate; never blue/washed blue.
- Allowed coloured icons — the complete list: (1) correct/wrong/neutral status marks in answer review (`--success`/`--danger`), (2) the active tab icon (`--blue-ink` inside `--blue-tint` pill — active state), (3) the selected quiz option's letter disc (blue fill, white letter — selection state), (4) `FileTypeIcon` logos, (5) the poster artwork.
- `--blue-tint` is **state only**. It is not a background for secondary actions or informative blocks. The Past Questions "Quizzes" banner uses `--tile`, not `--blue-tint`; `Select`/`Done` pills, download circles and share/copy circles use `--control-bg` + ink.
- One background shade: **`--tile`** (`#F6F7F9` light; `--surface` `#171A20` dark). Never invent a new grey, drop, tinted paper or blue "drop". No gradients, glows, glass, cream/beige grounds, rainbow avatar tints.
- Rejected experiment (do not repeat): a blue `#C4DDF5` drop on quiz panels. The user rejected it — the drop is the existing grey `--tile` in light only; dark keeps `--surface` + hairlines.

### 1.3 Universal icon size + stroke

- `src/lib/icons.ts`: `export const ICON_SIZE = 20; export const ICON_STROKE = 2.2;`
- **Every** UI icon uses `size={ICON_SIZE}` and `strokeWidth={ICON_STROKE}` (stroke weight matches the heavier UI type). No mixed 13/14/15/16/17/18/19 sizes anywhere.
- Exceptions only: tab-bar icons `size={22}` (still `ICON_STROKE`); large empty-state/shield illustrations keep their size (28–36px) at `ICON_STROKE`; glyph ticks inside fixed checkboxes (13–14px, stroke 2.6–3); `DeviceStage` drawn status bar; `FileTypeIcon` logos.
- Icon-only buttons: `.btn-circle` (`width: 48px; padding: 0; flex-shrink: 0`) on top of `.btn.btn-secondary`; `.icon-btn` / `.icon-btn-fill` 44px on bars; `.file-dl` 40px circle.
- Never use `w-12 px-0` on a `.btn`: unlayered `.btn { padding: 0 20px }` beats the utility, leaves 8px of content width and flex shrinks the SVG to a ~8px sliver (this produced the "tiny share/copy/download icons" bug). If an icon renders small, check the parent for flex shrinking before touching its `size`.
- Migration script recipe: read each file's `lucide-react` imports, rewrite `<Icon … size={N} …>` (`N < 28` → `ICON_SIZE`, always `strokeWidth={ICON_STROKE}`), insert the `ICON_SIZE/ICON_STROKE` import at the right `../` depth, drop unused named imports (`noUnusedLocals` fails otherwise).

### 1.4 Type — heavier, legible

UI face **Onest** (variable 100–900); display face **Nunito Sans** (variable 200–1000) for screen titles, page-level headings, sheet titles, course/lecturer titles, the campaign wordmark and course/quiz codes. Self-hosted in `public/fonts/` with OFL licences, preloaded in `index.html`, no Google Fonts.

| Element | Face | Size / weight | Notes |
| --- | --- | --- | --- |
| Screen title `.screen-title` | Nunito Sans | 27px / 750, -0.025em | Tab pages, pushed hero headings |
| Page heading `.display-title` | Nunito Sans | 20px / 750, -0.025em | "Course materials" |
| Section heading `.section-title` | Onest | 17px / 700, -0.015em | "Settings", file groups |
| Sheet title | Nunito Sans | 19px / 700, -0.02em | Rendered by `Sheet` |
| Course row title `.course-title` | Onest | 16px / 650, -0.005em | Blue code inline before it |
| File row title `.file-title` | Onest | 15.5px / 650 | 2-line clamp |
| Meta `.course-meta` / `.file-meta` / `.meta` | Onest | 13px / 600 | `--muted` (6.6–7:1 in both themes) |
| Course / quiz code `.course-code` | Nunito Sans | 13px / 800 | `--blue-ink`, plain text, never a pill |
| Buttons `.btn` / `.btn-sm` | Onest | 16px / 700 / 15px / 700 | 48px / 40px pills |
| Inline action `.text-btn` | Onest | 14px / 700 | 40px neutral pill |
| Chips / segmented items | Onest | 14px / 600 (selected 700) | |
| Inputs `.field-input`, search input | Onest | 16px / 550 | 48px tall, `--field` fill |
| Exam prompt | Onest | 18px / 600, -0.012em | Blue display number before it |
| Option text | Onest | 15.5px / 550, 1.42 | Letter disc 28px, 13.5px / 750 |
| Tab label | Onest | `clamp(10px, 2.8vw, 11px)` / 600 | 700 + `--blue-ink` when active |
| Empty-state title | Onest | 15px / 600 | Fact only |

Sentence case everywhere; uppercase only inside the brand poster/wordmark. Tabular numerals for counts, timers, scores, references.

### 1.5 Clean canvas (no tinted ground)

- Light canvas is **near-white**: `--paper: #FDFDFC`; raised surfaces `--surface: #FFFFFF`; the desktop phone stage is `--stage: #EFEFEC`. Never cream, beige, warm grey or tinted paper.
- Dark canvas: `--paper: #0E1014`; surfaces/panels `--surface: #171A20`; stage `#07080B`.
- The canvas stays clean; the single grey **panel shade** `--tile` (`#F6F7F9` light / `#171A20` dark) is only applied behind `.sheet-card` list panels and `.card` tiles — never as a page background or by recolouring the canvas.
- Rejected: tinting the page/quiz panels with the light-grey `#C4DDF5` blue drop or with grey on the canvas itself. Light mode uses the grey tile only where a panel exists; wherever there is no panel, it is `--paper`.
- No images/patterns as page backgrounds; the only full-bleed colour is the poster.

### 1.6 Real tokens only — never literal example hexes

The brief may say things like "use `#f4558*` (example — use the real tokens from the build)" or `#u66jdd`. **Never paste the placeholder literally**; resolve the *role* to the existing token from this build and reuse it:

| Role | Light token → value | Dark token → value |
| --- | --- | --- |
| Canvas | `--paper` `#FDFDFC` | `--paper` `#0E1014` |
| Surface (sheets, fields focus, poster card) | `--surface` `#FFFFFF` | `--surface` `#171A20` |
| Panel shade (lists, cards, banners, directory) | `--tile` `#F6F7F9` | `--tile` `#171A20` |
| Input/chip fill | `--field` `#F2F3F5` | `--field` `#1D2129` |
| Control fill (secondary buttons, `.text-btn`, `.file-dl`, `.btn-circle`) | `--control-bg` `≈ #E6E7E9` | `--control-bg` `≈ #26292E` |
| Primary blue | `--blue` `#004AAD` (press `#003A88`) | `--blue` `#2F6FE0` (press `#2559B8`) |
| State tint / accent text | `--blue-tint` `#E7EFFA` / `--blue-ink` `#004AAD` | `--blue-tint` `#16233A` / `--blue-ink` `#7FB0FF` |
| Ink / secondary / muted | `--ink` `#15171C` / `--ink-2` `#3F3D38` / `--muted` `#5C584F` | `#F3F1EA` / `#C9C5BA` / `#A6A299` |
| Hairlines | `--line` `rgba(21,23,28,.05)` / `--line-strong` `rgba(21,23,28,.10)` | `rgba(243,241,234,.10)` / `.18` |
| Status | `--danger` `#B3261E` / `--success` `#1F7A4D` | `#FF8A80` / `#6FD3A0` |

- When the user points at a colour already on screen ("use this background"), find the token that produced it (computed style / `tokens.css`) and reuse that token — don't create a new hex that is "close".
- Derived tokens (`--control-bg`, `--control-bg-hover`, `--control-bg-press`) are defined once in the default `:root` and resolve against the active theme.
- If a colour genuinely doesn't exist yet for a new role, add one token in `tokens.css` (all four theme blocks) and document it here before using it.

### 1.7 Rounded and softer edges — applied universally

Every surface and every control in the app is rounded; there are no sharp corners except rows clipping inside a rounded panel.

| Thing | Radius |
| --- | --- |
| Every button, `.text-btn`, chip, segmented track & item, search field | full pill `--radius-pill: 999px` |
| Icon buttons / download circles / avatar / camera badge | circles (`999px`) |
| Inputs `.field-input`, filter option cards | `--radius-control: 16px` |
| Cards, list panels (`.sheet-card`), quiz options | `--radius-card: 20px` (panels via `--list-radius: 20px`) |
| Rows (`.course-row`, `.file-row`) hover/press fill | 16px |
| Campaign hero card | `--radius-hero: 28px` |
| Poster panel | 24px |
| Sheets (top corners only) | `--radius-sheet: 32px` |
| Toast / submit-sheet tiles | 18px |
| Skeletons | 14px |

- If you add a control or surface, take its radius from this scale — never 0, 4, 6, 8 or 12px. Soft press feedback (`scale(.97)`), pill-shaped dock and selection bar.
- Dividers that sit between rows inside a panel clip to the panel radius (`overflow: hidden`), so rows look continuous with the rounded container.

### 1.8 Alignment, spacing and less-visible dividers

- **One page gutter: 20px** (`px-5`). Every tab page heading, pushed-screen content, panel edge and section title aligns on the same 20px axis. Panels span the gutter (`px-5`), radius 20px.
- **Row inset inside panels: `--row-x: 14px`** — rows use `padding: 16px var(--row-x)`. Row text lands 34px from the screen edge (20px gutter + 14px inset) and 14px from the panel edge; icons, codes, titles and meta all share that left axis. `.course-row` min-height 72px; `.file-row` 76px.
- **Vertical rhythm:** tab heading block `paddingTop: calc(var(--safe-top) + 10px)`; content begins `mt-4` (16px) after the heading; sections separated by `mt-6` (24px); dense lists stack flush (no gaps between rows); inline chip rows use `gap-2` (8px); card grids `gap-3` (12px); icon-to-text gap 12px in rows, 10px in options, 8px in buttons; exam question blocks `mt-7 pt-7` (28px) around their divider.
- **Spacing scale:** 4px base — use 4 / 8 / 10 / 12 / 14 / 16 / 20 / 24 / 28 / 32. Avoid odd 5/7/13px one-offs.
- **Left-aligned text** for everything functional (titles, rows, forms, hints, banners). Centred text only for the signed-out profile prompt and `EmptyState`.
- **Less-visible dividers:**
  - Light mode: panels have **no borders and no row dividers** (`--divide: transparent`, `--card-border: transparent`, `--list-border: transparent`) — whitespace separates. Hairlines exist only where a divider is truly needed (`--line` 5% ink; `--line-strong` 10%, e.g. between exam question blocks). Never a full-opacity grey rule.
  - Dark mode: `--divide` / `--card-border` / `--list-border` become `--line` (10% ink) hairlines on `--surface` panels — barely there.
  - Inputs/chips/segmented tracks have **no borders** (filled `--field`); only focus adds a blue border + tint ring. Rows never have borders; their press/hover tint is `color-mix(in srgb, var(--ink) 4–6%, var(--tile))`.
  - Do not box the same content twice (panel + card + outline). One container level per group.

### 1.9 Copy: no tautologies, fillers or eyebrows (explicit ban)

The UI speaks only what the user does not already see. Full rules and examples: §4.

- **No tautology / restatement.** Never write a line that says the same thing as the heading, the control, or the row below it. (Bad: "Timed, shuffled practice · 11 quizzes" above level cards; bad: "Choose a level" prompt; bad: empty-state hint "You have not attempted a quiz yet." under the title "No quizzes yet".)
- **No eyebrows / kickers.** No small uppercase or mini-label above a heading ("PAST QUESTIONS" over "Past Questions", "QUICK LINKS" over the cards, "ACCOUNT" over the name). The heading is the heading.
- **No fillers.** Delete "Oops!", "Welcome back!", "Ready to ace your exams?", "Take your studies to the next level", "How it works", "Pro tip", "Please note", "Simply", "Just", "Easily", "Seamlessly", "In a hurry?", "Browse and discover", instructional hints ("Tap a card to open it"), and encouraging sign-offs.
- **No duplicate facts per row.** Global facts (attempts allowed, level) are stated once where they apply (check-in meta line, chooser count), not on every item.
- **Buttons are verbs, not slogans:** `Open`, `Select`, `Done`, `Browse quizzes`, `Edit profile`, `Sign out`, `Choose`, `Change`, `Use browser default`, `Review answers`, `Keep working`, `Submit`, `Retake quiz (attempt n of N)`.
- **Allowed exceptions:** genuinely status copy ("Saved on this device.", "Download started", "Saved to KSBSA Materials"), the check-in fact "Start the timer now — it does not pause.", the "(optional)" marker on a field that truly is optional, and the About description paragraph. Everything else gets deleted first.

## 2. Token tables

### 2.1 Colours (`src/design/tokens.css`)

| Token | Light | Dark |
| --- | --- | --- |
| `--paper` | `#fdfdfc` | `#0e1014` |
| `--surface` | `#ffffff` | `#171a20` |
| `--surface-2` | `#f6f7f9` | `#1d2129` |
| `--field` | `#f2f3f5` | `#1d2129` |
| `--tile` | `#f6f7f9` | `#171a20` |
| `--stage` | `#efefec` | `#07080b` |
| `--ink` | `#15171c` | `#f3f1ea` |
| `--ink-2` | `#3f3d38` | `#c9c5ba` |
| `--muted` | `#5c584f` | `#a6a299` |
| `--line` | `rgba(21,23,28,.05)` | `rgba(243,241,234,.10)` |
| `--line-strong` | `rgba(21,23,28,.10)` | `rgba(243,241,234,.18)` |
| `--blue` / `--blue-press` | `#004aad` / `#003a88` | `#2f6fe0` / `#2559b8` |
| `--blue-tint` | `#e7effa` | `#16233a` |
| `--blue-ink` | `#004aad` | `#7fb0ff` |
| `--danger` / `--success` | `#b3261e` / `#1f7a4d` | `#ff8a80` / `#6fd3a0` |
| `--control-bg` / `-hover` / `-press` | `color-mix(in srgb, var(--ink) 7% / 10% / 14%, var(--tile))` | same formulas resolve per theme |
| Grouping (light) | `--list-bg: var(--tile)`, `--list-border: transparent`, `--divide: transparent`, `--card-border: transparent`, `--list-radius: 20px`, `--row-x: 14px` | — |
| Grouping (dark) | — | `--list-bg: var(--surface)`, `--list-border: var(--line)`, `--divide: var(--line)`, `--card-border: var(--line)`, same radius/row-x |
| `--shadow-sheet` | `0 -12px 40px -12px rgba(15,20,30,.22)` | `0 -12px 40px -12px rgba(0,0,0,.6)` |
| `--logo-filter` | `none` | `brightness(0) invert(1)` |
| Safe areas | `env(safe-area-inset-*)`; framed mode overrides inline to `64px / 20px` | |

- Tailwind v4 `@theme inline` mapping is required so utilities (`bg-tile`, `text-muted`, `bg-surface`…) read runtime variables.
- Theme blocks order: `:root` (light) → `:root[data-theme="dark"]` (Dark A) → `:root[data-theme="dark-b"]` (Dark B) → `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]):not([data-theme="dark-b"]) {…} }` (system dark = our own Dark A; the two `:not()` guards keep forced Light and Dark B from being overridden) → `:root[data-theme="light"]` (repeat light so forced light beats system dark).
- **Four appearance modes:** `system` (follows the OS: our Light / our Dark A), `light`, `dark` (Dark A — our own), `dark-b` (Dark B — the admin desk's dark palette). Stored in `ksbsa-mobile:theme`; `?theme=system|light|dark|dark-b` previews. UI segmented labels: `System`, `Light`, `Dark A`, `Dark B`.
- **Dark B (admin palette)** — `:root[data-theme="dark-b"]`: same paper/surface/field/ink/blue as Dark A (`#0E1014` / `#171A20` / `#1D2129` / `#F3F1EA` / `#2F6FE0` …) with `--muted #96928A` (Dark A uses `#A6A299`), `--list-radius: 16px` (Dark A 20px), hairline-bordered panels (`--list-border`/`--divide`/`--card-border` = `--line`), and warm warning colours — `.quiz-timer`/`.quiz-warn-bar` warn = bg `#2A2114` text `#E4B36C`, critical = bg `#2C1A19` text `#FF8A80` (scoped CSS overrides under `:root[data-theme="dark-b"]`; light + Dark A keep their existing timer colours). `--logo-filter: brightness(0) invert(1)`; `color-scheme: dark`; `ExamWatermark` treats `dark-b` as dark.
- Row hover/active must be `color-mix(in srgb, var(--ink) 4–6%, var(--tile))` — `--surface-2` equals `--tile` in light and is invisible.

### 2.2 Motion & layering

- `--ease-out: cubic-bezier(.23,1,.32,1)` (feedback/entrances), `--ease-drawer: cubic-bezier(.32,.72,0,1)` (sheets). 160ms controls, 200ms backdrop, 280ms sheet, 220ms `.page-enter` (opacity + translateY(6px)).
- Press: `scale(.97)` buttons, `scale(.94)` icon buttons, `scale(.985)` cards/options, `scale(.96)` `.text-btn`. Reduced-motion query shortens/disables all.
- z-index: tab bar 30, selection dock 40, drawn status bar 45, device frame 50, sheet 70, home indicator 80, toast 90.

## 3. Component / class inventory (`src/index.css`)

- **Shell:** `.page`, `.page-body`, `.page-scroll`, `.page-enter`, `.app-root`, `.exam-sheet-content`.
- **Bars:** `.home-bar` (+ `.home-bar-logo`, `.home-bar-actions`), `.top-bar`, `.top-bar-title`, `.top-bar-right`, `.tab-bar` (`repeat(4, 1fr)`), `.tab-item`, `.tab-icon(.is-active)`, `.tab-label(.is-active)`.
- **Buttons:** `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-sm`, `.btn-block`, `.btn-circle`, `.text-btn`, `.icon-btn`, `.icon-btn-fill`, `.file-dl`.
- **Controls:** `.segmented`, `.segmented-item[aria-selected]`, `.chip[aria-pressed]`, `.search-field` (48px pill, real `<input type="search">`), `.field-input` (48px, 16px radius).
- **Rows & panels:** `.sheet-card` (grey tile light / surface+hairline dark), `.divide-line > * + *`, `.course-row`, `.course-code`, `.course-title`, `.course-meta`, `.course-side`, `.course-count`, `.file-row`, `.file-title`, `.file-meta`, `.card`.
- **Quiz:** `.quiz-option`, `.quiz-option-letter`, `.quiz-option-text`, `.quiz-timer[data-tone]`, `.quiz-warn-bar`, `.exam-progress-track`, `.exam-progress-fill`, `.nav-tile[data-state]`, `.exam-protected`, `.exam-shield`, `.exam-watermark`.
- **Chrome:** `.dock`, `.toast`, `.skeleton`, `.sheet-panel[data-open]`, `.sheet-grabber`, `.sheet-foot`, `.campaign-card`, `.poster`.
- **Device stage:** `.device-stage`, `.device-frame`, `.device-screen`, `.device-viewport`, `.device-frame-img`, `.status-bar`, `.home-indicator`, `.mobile-stage`, `.mobile-viewport`.

## 4. Copy rules — tautologies, fillers, eyebrows (examples from this build)

### 4.1 Rules

1. Sentence case. Short declaratives. No exclamation marks, no "Oops", no welcome headlines, no marketing CTAs, no how-to / "How it works" footers, no FAQ entries that restate the UI.
2. No tautology: a line must add a fact not already visible in the heading, control or adjacent row.
3. No eyebrows/kickers (mini uppercase or label above a heading).
4. No fillers: "Simply", "Just", "Easily", "Please note", "Pro tip", "In a hurry?", "Browse and discover", "Tap to…", "Did you know".
5. No repeated global facts on every row.
6. Placeholders are examples, not instructions: "Title or course code", "Course or year", "Name, reference or receipt ID", "you@knust.edu.gh", "2094812".
7. Errors name the field and the fix: "Enter your full name.", "Enter the email.", "Enter a valid email address.", "Use 5–15 letters or digits, or leave blank."
8. Buttons are verbs: Open, Select, Done, Choose, Change, Submit, Next, Prev, Finish, Save changes, Sign in, Sign out, Create account, Browse quizzes, Edit profile, Review answers, Keep working, Retake quiz (attempt n of N), Results, Use browser default.
9. Real contact only: `ksbsa.vp@gmail.com`. Never a placeholder phone number or WhatsApp.

### 4.2 Before → after examples (what was actually removed in this build)

| Removed / rejected | Kept / replacement | Why |
| --- | --- | --- |
| Lead line "Timed, shuffled practice · 11 quizzes" above the quiz chooser | Level rows `Level 100 · 5 quizzes`, `Level 200 · 6 quizzes`, `Level 300 · No quizzes yet` | The heading and rows already say it |
| Prompt "Choose a level" above the level cards | Nothing — cards/list are the control | Tautology |
| Results page lead paragraph ("Find your quiz results…") | Field placeholder `Name, reference or receipt ID` + `Check` | Eyebrow + filler |
| Empty-state hint "You have not attempted a quiz yet." under the title "No quizzes yet" | Title alone + action `All levels` | Hint restates title |
| Semester chip row on the quiz list (restating the semester just chosen) | Back returns to the semester chooser; list starts under the TopBar | Duplicate state |
| "2 attempts · Level 100" repeated on every quiz row | Stated once: chooser count + check-in meta `140 questions · 2 hr · 2 attempts` | Repeated global facts |
| Course page code line `ACF 367` / `Level 300 · Semester 1` under the bold title | Level · semester joined to the department/lecturer meta line | Duplicate metadata |
| "About this portal" explainer and how-to / FAQ blocks | Description paragraph + Contact + Gar AI Labs + Version | Fillers |
| Placeholder WhatsApp number `+233 24 000 0000` and duplicate links | Real email row only | Fake data |
| "Tap a level to start" / "Swipe to see more" hints | Deleted | Instructional filler |
| Small uppercase eyebrow labels ("QUICK LINKS", "TIMED QUIZ", "ACCOUNT") | Not used anywhere; headings are headings | Eyebrow ban |
| Blue-tint "Select" pill, blue-tint download circle, blue-tint Past Questions banner | Neutral `--control-bg` pills/circles with ink icons; banner on `--tile` | Less decorative colour / no icon colourisation |
| Blue `#C4DDF5` quiz drop | Existing grey `--tile` `#F6F7F9` in light only; dark `--surface` + hairlines | One grey shade; canvas stays clean |
| Sparse profile (header + rows) | Identity tile, results panel, inline settings, about, sign out | Fill the viewport with real content |

### 4.3 Canonical strings

- Library: `No files match these filters.`, `Couldn't load files.` + Retry.
- Past questions: `No past questions for this course yet.`
- Quizzes: `No quizzes yet` (row + list), `No attempts yet.`, `Questions 1–5 of 60`, `0 answered`, `Start the timer now — it does not pause.`
- Profile: `No attempts yet.`, `Browser default`, `Device downloads`, `Files and ZIP archives are saved to this folder.`
- Toasts: `Download started`, `File ready`, `N files zipped`, `Saved to <folder>`, `Profile updated`, `Profile photo updated`, `Photo removed`, `Account created`, `Signed in`, `Signed out`, `N of M files couldn't be fetched`.
- Errors: `Enter your full name.`, `Enter the email.`, `Enter a valid email address.`, `Use 5–15 letters or digits, or leave blank.`

## 5. Spacing & alignment quick reference

| Context | Value |
| --- | --- |
| Page gutter | 20px (`px-5`) — one axis for headings, panels, section titles |
| Row inset inside panel | 14px (`--row-x`), vertical padding 16px; text at 34px from screen edge |
| Content after tab heading | 16px (`mt-4`) |
| Between sections | 24px (`mt-6`) |
| Between panels | 16px (`mt-4`) |
| Chip row / option stack gap | 8px (`gap-2` / `space-y-2`) |
| Option stack above buttons | 14px (`mt-3.5`) |
| Card grid gap | 12px (`gap-3`) |
| Row icon → text gap | 12px; option letter → text 10px; button icon → label 8px |
| Exam question blocks | 28px gap + hairline (`mt-7 pt-7 border-t border-[var(--line-strong)]`) |
| Section title → its panel | 8px (`mb-2`) |
| Sub-hint under a panel | 10px (`mt-2.5`), `px-1` |
| Dividers | none in light panels; `--line` hairline in dark; `--line-strong` only for exam block separators; never full-opacity rules |
