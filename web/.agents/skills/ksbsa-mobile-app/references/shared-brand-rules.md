# Shared brand rules — student app + admin desk (unified)

The KSBSA Resource Portal mobile product is **two surfaces, one brand**: the student app
(`apps/consumer/web/`, this app) and the admin app (`apps/admin/` — prototype + Expo port, its
rules in `admin/RULES.md` and `admin/DESIGN.md`). Both feel like one product: calm, exact,
academic; near-white ground, ink, one blue accent, soft rounded geometry, heavy legible type.

Whenever a shared rule changes, update **all four places together**: this skill,
`apps/consumer/web/src/design/tokens.css`, `apps/shared/tokens.css`, and the admin prototype's
`Unified brand pass` block at the end of `admin/prototype/app.css` (plus
`admin/ksbsa-admin-mobile/src/theme.ts` for the Expo port).

## 1. Shape — soft and rounded everywhere

| Element | Radius |
| --- | --- |
| Button-like controls: buttons (all sizes), chips, segmented track + items, search field, text buttons, Google button | **pill** `999px` |
| Icon buttons, sheet close, search clear, back-pill icon | circle `50%` |
| Inputs, selects, dropdown menus, notices, option cards (role/choice cards), action rows, icon tiles (36–44px), sign-out row | **16px** |
| Cards, tiles, grey list panels, quick-links, dropzone, facts tile, empty-state tile, qcard | **20px** |
| Hero brand card (admin figures card) | **28px** |
| Bottom sheets, sign-in panel | **32px** (top corners) |
| Alert dialog | **24px** |
| Toast | **18px** |
| Selection marks inside a 20–22px ring (radio/check) | ring `50%`, glyph **14px** |

Content is **flat**: no drop shadows on cards or tiles in either theme (only sheets, alerts
and the hero brand card carry shadow). Scroll panels, rows and inputs get no elevation.

## 2. Icons — one size, one weight

- Every UI icon is **20px, stroke 2.2** (main: `ICON_SIZE = 20`, `ICON_STROKE = 2.2`; admin
  prototype `.ic { width:20px; height:20px; stroke-width:2.2 }`; Expo `<Icon size={20}>`).
- Exceptions, and only these: **tab bar 22px** (same 2.2 stroke); **empty-state illustration
  28px**; **file-type glyphs** (brand art — own palette and sizes); **ring selection marks**
  14px inside their ring. The admin `--sm/--lg/--xl` size modifiers collapse to 20px.
- Icons are monochrome: ink/ink2/muted. Colour is allowed only for: active tab, an action's
  own icon inheriting its text colour, destructive icons (danger), selected-state marks and
  file glyphs. No coloured icon tiles; neutral `field`/`tile` tile + neutral glyph if needed.

## 3. Type — heavier, never faint

- **Onest** for every UI surface; **Nunito Sans** for display only (hero titles, figures,
  codes, wordmark). No third face.
- Scale: screen title 26–27 / 750–800; section title 17/700; row title 16/650 (compact
  quick-row 15/650); meta / row sub **13/600**; buttons **16/700** (small/text 15/700);
  chips & segmented **14/650**; inputs & selects **16/550**; sheet title 19/700; field/fact
  labels 13/650; legal/footnote 13/500; display figures Nunito Sans 800.
- Muted text is never lighter than: light `#5C584F` (≥6.6:1), dark `#96928A` on the admin
  desk / dark B, `#A6A299` in the main app's own dark A. 12px/500 grey text was rejected
  as "too light".
- Course codes: Nunito Sans 800, 13px, **ink** — never blue.

## 4. Colour roles

- **Neutrals ~95%** of every screen: paper / surface / surface-2 / field / tile / stage +
  ink / ink2 / muted + hairlines. No new "close" greys — tokens only.
- **Blue = interactive / selected only**: primary buttons, focus rings, active segmented /
  chips / tab pill, text buttons & links, section links, selection checks, progress bars,
  the storage meter fill. Never for static emphasis — course codes, role labels, info
  notices, success cards, decorative icons, icon tiles.
- **Status colours are text only** (quiet tones): warn light `#7F5A17` / dark `#D9B077`,
  danger `#B3261E` / `#FF8A80`, success `#1F7A4D` / `#6FD3A0` (admin dark uses
  `#E4B36C` / `#2A2114` warn chips). Never a container fill behind a status.
- **Tints**: blue-tint only for selection / active states; danger-tint only for error
  notices; info notices use neutral tile + muted.
- **Avatars**: single neutral treatment — `field` bg + `ink2` initials; no multi-hue tints.
- **Sanctioned colour accents / brand moments**: the sign-in blue stage, the admin
  Overview figures card (white emblem), the student campaign poster, file-type glyphs,
  and correct/wrong quiz markers. Nothing else is coloured for decoration.
- Light lists sit on the **grey tile panel** (`--list-bg: var(--tile)` `#F6F7F9`, 20px
  radius, 14px row inset, no border); dark keeps `#171A20` panels with hairlines, 20px.
  Row hover/active on the panel = `color-mix(in srgb, var(--ink) 6%, var(--list-bg))`
  (RN `controlBg`). Secondary buttons = neutral `--control-bg` (7% ink in tile), ink text,
  no border; press `--control-bg-press` (14%).
- **Dark tones:** the admin's dark palette (paper `#0E1014`, surface `#171A20`, muted
  `#96928A`, warm warn `#E4B36C` on `#2A2114`) is the admin's own and is offered in the
  student app as **Dark B**; the student app's own dark A keeps muted `#A6A299`.

## 5. Copy & information discipline (shared)

- Say it once. No tautologies, no eyebrow labels, no subtitles that repeat the title, no
  footer notes that explain the visible UI, no Required/Optional tags on fully compulsory
  forms.
- No permission checklists, role summaries, action subtitles or explanatory footnotes.
  Only real consequence notes survive ("Loses access immediately" on Remove).
- Rows show scan facts only; the detail sheet carries the full set (e.g. admin file row
  meta = course code · level/semester · size; downloads live on the detail sheet).
- Screen subtitles are one short line; section links are two words ("See all").
- Sentence case; plain words; no "slop" marketing voice.

## 6. Allowed per-surface differences

| | Student app (`main/`) | Admin desk (`admin/`) |
| --- | --- | --- |
| Tabs | Home · Library · Quizzes · Profile (4) | Home · Files · Upload · Courses · Account (5) |
| Audience | Students, public-facing | Invited team (Owner / Super Admin / Editor), preview passcode `ksbsa-dev-2027` |
| Brand moment | Campaign poster, hero quiz art | Sign-in blue stage, Overview figures card |
| Dark tone | Own dark A (`muted #A6A299`) + optional Dark B | Own dark (the Dark B palette, `muted #96928A`) |
| Unique patterns | Quizzes, downloads folder, account profile | Reviewer-by-table flows, ten-cell storage meter, role gate |

## 7. Admin-side learnings already reflected in the student rules

- Neutral fields, grey tile panels, 20px panels, pill controls, 20/2.2 icons, 13/600 meta,
  16/650 row titles — unified in this pass.
- From the admin desk's own rulebook (now shared): accent strictly interactive-only,
  status colour text-only with quieter tones, single neutral avatar, no coloured icon
  tiles, "say it once" info discipline, custom glyphs drawn from the desk world and
  audited at 20px (e.g. `access-badge`/`teams`, `request-form`), and the ten-cell capacity
  strip for storage (one cell per GB, 8px tall, 3px gaps, 2.5px radius, track `lineStrong`,
  fill `blue` only, 8% minimum sliver; meta line "551 MB of 10 GB · 5% of the free tier
  used" with amount `ink2` 600).
