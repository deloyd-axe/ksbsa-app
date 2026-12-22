# Shell, Sheets and Tokens Recipes (React + Tailwind v4)

## Tokens with light/dark and grouping

Tailwind v4: map theme colours to runtime CSS variables so one class set follows the system theme.

```css
@import "tailwindcss";
@import "./design/tokens.css";
```

`design/tokens.css` — light is near-white with spacing-led grouping; dark uses surface steps and hairlines:

```css
@theme inline {
  /* Brand pairing from the desktop product (PatroMe/KSBSA: Onest UI + Nunito Sans display) */
  --font-sans: "Onest", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
  --font-display: "Nunito Sans", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif;
  --color-paper: var(--paper);
  --color-surface: var(--surface);
  --color-surface-2: var(--surface-2);
  --color-field: var(--field);
  --color-tile: var(--tile);
  --color-ink: var(--ink);
  --color-ink-2: var(--ink-2);
  --color-muted: var(--muted);
  --color-line: var(--line);
  --color-line-strong: var(--line-strong);
  --color-blue: var(--blue);
  --color-blue-tint: var(--blue-tint);
  --color-blue-ink: var(--blue-ink);
}

/* Brand fonts — self-hosted from the desktop repo into public/fonts/, licences alongside.
@font-face { font-family: "Onest"; src: url("/fonts/Onest-VariableFont.woff2") format("woff2"); font-weight: 100 900; font-display: swap; }
@font-face { font-family: "Nunito Sans"; src: url("/fonts/NunitoSans-VariableFont.woff2") format("woff2"); font-weight: 200 1000; font-display: swap; }
*/

:root {
  --paper: #fdfdfc; --surface: #ffffff; --surface-2: #f6f7f9;
  --field: #f2f3f5; --tile: #f6f7f9; --stage: #efefec;
  --ink: #15171c; --ink-2: #3f3d38; --muted: #5c584f;
  --line: rgba(21,23,28,.05); --line-strong: rgba(21,23,28,.10);
  /* neutral control fill derived from ink over the grey tile (secondary buttons, inline actions, icon buttons) */
  --control-bg: color-mix(in srgb, var(--ink) 7%, var(--tile));
  --control-bg-hover: color-mix(in srgb, var(--ink) 10%, var(--tile));
  --control-bg-press: color-mix(in srgb, var(--ink) 14%, var(--tile));
  /* grouping tokens — light: every list panel sits on the grey tile */
  --divide: transparent; --card-border: transparent;
  --list-bg: var(--tile); --list-border: transparent; --list-radius: 20px; --row-x: 14px;
  --blue: #004aad; --blue-press: #003a88; --blue-tint: #e7effa; --blue-ink: #004aad;
  /* shape — full pills for controls, soft radii for surfaces */
  --radius-pill: 999px; --radius-control: 16px; --radius-card: 20px; --radius-hero: 28px; --radius-sheet: 32px;
  --ease-out: cubic-bezier(.23,1,.32,1); --ease-drawer: cubic-bezier(.32,.72,0,1);
  --safe-top: env(safe-area-inset-top, 0px); --safe-bottom: env(safe-area-inset-bottom, 0px);
  color-scheme: light;
}
:root[data-theme="dark"] { /* dark overrides … */
  --paper: #0e1014; --surface: #171a20; --surface-2: #1d2129; --field: #1d2129; --tile: #171a20;
  --ink: #f3f1ea; --ink-2: #c9c5ba; --muted: #a6a299;
  --line: rgba(243,241,234,.10); --line-strong: rgba(243,241,234,.18);
  --divide: var(--line); --card-border: var(--line);
  --list-bg: var(--surface); --list-border: var(--line); --list-radius: 20px; --row-x: 14px;
  --blue: #2f6fe0; --blue-tint: #16233a; --blue-ink: #7fb0ff;
  color-scheme: dark;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { /* same dark overrides */ }
}
:root[data-theme="light"] { /* same light overrides, repeated so forced light beats system dark */ }
```

- The `@theme inline` is required for the overrides to take effect: without `inline`, Tailwind copies the resolved value at build time.
- `--list-bg` / `--list-border` / `--list-radius` / `--divide` / `--card-border` / `--row-x` exist so one component class yields the grey tile panel in light and a bordered surface in dark:
  `.sheet-card { background: var(--list-bg); border: 1px solid var(--list-border); border-radius: var(--list-radius); overflow: hidden; }`, `.divide-line > * + * { border-top: 1px solid var(--divide); }`, rows `padding: 16px var(--row-x)`. Light: `--list-bg: var(--tile)` (`#f6f7f9`), 20px radius, no border, no dividers, 14px row inset. Dark: `--surface`, hairline border and dividers, 14px inset. Derive row hover/active as `color-mix(in srgb, var(--ink) 4–6%, var(--tile))` — `--surface-2` equals `--tile` in light, so reusing it makes the feedback invisible. Derived tokens such as `--control-bg` are defined once in the default `:root`; their `var(--ink)` / `var(--tile)` references resolve against the active theme.
- Tiles (`.card`) use `--tile` with `--card-border`; light is a soft `#f6f7f9` fill with no edge, dark is the surface with a hairline. Inputs, chips, segmented tracks and icon filter buttons use `--field` with no border; on focus they switch to `--surface` with a blue border + 3px tint ring.
- On dark themes a primary button can be `--blue` with white text; accent text on tints should use the lighter `--blue-ink`.
- `--muted` is darkened until it clears ~6.6:1 on both `--tile` and `--paper` (`#5c584f` light / `#a6a299` dark) — a muted that only just passes 4.5:1 reads as "too light" next to heavier type.

## Theme switching

```tsx
// lib/theme.tsx — mode is 'system' | 'light' | 'dark' | 'dark-b'
function readInitialMode(): ThemeMode {
  const p = new URLSearchParams(window.location.search).get('theme');
  if (p === 'system' || p === 'light' || p === 'dark' || p === 'dark-b') return p;   // preview override
  const s = localStorage.getItem('ksbsa-mobile:theme');
  return s === 'light' || s === 'dark' || s === 'dark-b' || s === 'system' ? s : 'system';
}
// effect on [mode]:
if (mode === 'system') document.documentElement.removeAttribute('data-theme');
else document.documentElement.setAttribute('data-theme', mode);
localStorage.setItem('ksbsa-mobile:theme', mode);
```

- Wrap the app in the provider above `ToastProvider`; expose `{ mode, setMode }` through context.
- UI: a four-item segmented control — **System / Light / Dark A / Dark B** — in the inline Settings section on the Profile page (not inside an About sheet, a modal, or a standalone settings screen). System follows the OS with the app's own light / Dark A; Light and Dark A are the app's own; Dark B is the admin desk's dark palette (`:root[data-theme="dark-b"]`). Reuse `.segmented` + `.segmented-item[aria-selected="true"]`.
- CSS order matters: put `:root[data-theme="dark"]` (Dark A) first, then `:root[data-theme="dark-b"]` (Dark B), then the `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]):not([data-theme="dark-b"]) { … } }` block, then `:root[data-theme="light"]` last. The media selector excludes forced light and forced Dark B; the trailing forced-light block guarantees system dark cannot leak through, including when the OS setting is dark and the user picks Light.
- Verify with emulated `prefers-color-scheme: dark` + `?theme=light` → computed `--paper` must be `#fdfdfc`; `?theme=dark` → `#0e1014`; `?theme=system` → dark. The choice persists in localStorage.

## App shell and tab bar

```css
.tab-bar {
  flex-shrink: 0; display: grid; grid-template-columns: repeat(4, 1fr); /* one column per tab */
  padding: 6px 8px calc(6px + var(--safe-bottom));
  background: color-mix(in srgb, var(--paper) 94%, transparent);
  backdrop-filter: blur(20px) saturate(1.4);
  border-top: 1px solid var(--line);
  box-shadow: 0 -4px 18px rgba(15,20,30,.035);
}
.tab-icon { display: flex; align-items: center; justify-content: center; width: 56px; height: 28px; border-radius: 999px; }
.tab-icon.is-active { background: var(--blue-tint); color: var(--blue-ink); }
.tab-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; font-size: clamp(10px, 2.8vw, 11px); font-weight: 600; letter-spacing: -0.01em; }
.tab-label.is-active { color: var(--blue-ink); font-weight: 700; }
```

- **Auth gate:** `/sign-in` (`SignInPage`) is the only route outside `<Route element={<RequireAuth/>}>`; when there is no Google session the guard redirects there with `state.from`, and when a session exists without a profile it renders `CompleteSignup`. The tab bar and all screens only mount for signed-in students (`ksbsa-mobile:session` + `ksbsa-mobile:profile`, see `downloads-accounts.md` §1).
- Routes: `<Route element={<AppShell/>}>` holds the four tab screens (`/`, `/library`, `/quizzes`, `/profile`) plus `/past-questions` (reachable from the Home quick card, no tab of its own); pushed screens (`/search`, `/course/:slug`, `/lecturers/:id`, `/profile/about`, `/quizzes/results`, `/quizzes/:level…`, `/quiz/:slug`) sit outside so the tab bar unmounts; `/profile/settings` redirects to `/profile`. `AppShell` = `<div className="page-body"><Outlet/><TabBar/></div>`. Match the `.tab-bar` `grid-template-columns: repeat(N, 1fr)` to the tab count; four tabs (`Home`, `Library`, `Quizzes`, `Profile`) with `clamp(10px, 2.8vw, 11px)` labels leave the longest label ("Library"/"Quizzes") well clear at 320px. Past Questions has no tab — Home serves it.
- Tab pages use `.page` with a `px-5` heading block at `paddingTop: calc(var(--safe-top) + 10px)` and `h1.screen-title`, then `.page-scroll.page-enter.mt-4` for the content above the tab bar; pushed pages use `TopBar`. `TopBar` back goes to the previous page: read `(window.history.state as { idx?: number } | null)?.idx ?? 0`; if `idx > 0` call `navigate(-1)`, else `navigate(backTo ?? '/', { replace: true })`. Use the same guard on custom back buttons (Search) instead of hard-coded `navigate(-1)` or `navigate(backTo)`.
- `.app-root` is `display: flex; flex-direction: column; overflow: hidden`; pages are `flex: 1; min-height: 0; display: flex; flex-direction: column`; scrollable content is `flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none`. Header and dock are siblings outside the scroll area, so they stay pinned without `position: fixed`.
- Active tab gets at least two differentiators: tinted icon pill, accent colour and bold label.

## Sheet with drag-to-dismiss

Structure: fixed root → fading backdrop → panel (`transform: translateY(100%)` → `translateY(0)` on `[data-open="true"]`, transition 280 ms drawer curve). Render it inline inside `.app-root`, not in a portal.

```tsx
// mount + one rAF to trigger the open transition
export function Sheet({ open, onClose, title, children, footer }: SheetProps) {
  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ startY: 0, lastY: 0, startTime: 0, active: false });
  const onCloseRef = useRef(onClose); onCloseRef.current = onClose;

  useEffect(() => {
    if (open) {
      setMounted(true); setDragY(0);
      const raf = requestAnimationFrame(() => setEntered(true));   // one rAF only
      return () => cancelAnimationFrame(raf);
    }
    setEntered(false);
    const t = window.setTimeout(() => setMounted(false), 300);     // match close transition
    return () => window.clearTimeout(t);
  }, [open]);

  // Esc closes, focus moves to the close button, restores on unmount.
  // Keep the deps [open, mounted] and call onCloseRef.current() — not onClose.

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startY: e.clientY, lastY: e.clientY, startTime: performance.now(), active: true };
    setDragging(true);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    drag.current.lastY = e.clientY;
    const raw = e.clientY - drag.current.startY;
    setDragY(raw < 0 ? raw * 0.3 : raw);                           // rubber-band upward
  };
  const endDrag = () => {
    if (!drag.current.active) return;
    drag.current.active = false; setDragging(false);
    const elapsed = Math.max(1, performance.now() - drag.current.startTime);
    const velocity = (drag.current.lastY - drag.current.startY) / elapsed;  // px/ms
    if (dragY > 120 || velocity > 0.55) onCloseRef.current(); else setDragY(0);
  };
  // panel style: dragging ? { transform: `translateY(${dragY}px)` } : undefined
}
```

- Panel: `max-height: 88%; border-radius: var(--radius-sheet) var(--radius-sheet) 0 0; padding-bottom: var(--safe-bottom); box-shadow: var(--shadow-sheet)` (32px top corners). Body scrolls (`overflow-y: auto`), header and footer pinned. `data-dragging="true"` disables the CSS transition so the sheet tracks the finger 1:1.
- Grabber: 40×5 rounded bar inside a 10px-tall `touch-action: none` strip; pointer capture on the strip; `user-select: none` on the title. Grabber colour is `--line-strong`.
- Backdrop: `background: rgba(10,12,16,.45); backdrop-filter: blur(2px); transition: opacity 200ms`. Add `style={{ touchAction: 'none' }}` so wheel/touch does not chain to the page below.
- Keep the last item during the close animation: `const last = useRef(item); if (item) last.current = item; const current = item ?? last.current;` and render the sheet with `open={item !== null}`.
- Sheet kinds that worked well: File details (icon + title + course + 2-column facts grid on a borderless `bg-tile` fill + footer actions), Filters (2-column selectable option cards — selected is blue tint with a blue border + check, unselected is a borderless `bg-field` fill — live count on the primary "Show N files" button, Reset), Account (Edit profile / Sign in / Create account: full name, email, level segmented, optional reference; footer button uses `form="account-form"`; validate on submit with field-level errors). Profile (with its inline Settings section) is a tab page inside the shell and About (`/profile/about`) is a pushed page — neither is a sheet; there is no separate settings route.

## Layering

- Tab bar `z-index: 30`, contextual selection dock `z-index: 40` (`bottom: calc(var(--safe-bottom) + 72px)` — just above the tab bar), sheet root `70`, toast `90`, drawn home indicator `80`, drawn status bar `45`. Home indicator above sheets; status bar below the sheet backdrop so the app dims as one surface.

## Contextual selection dock

Fixed pill above the tab bar: ink background, count + size (tabular numerals), primary "Download ZIP" button (paper background, ink text) and an X to exit selection. While busy, swap the row for a spinner + `current/total · title` + a 4px progress track; the dock stays mounted through the 800 ms completion delay so the success state is visible before the selection clears.

## File actions

- Single download: create an `<a href=downloadUrl download=downloadFilename>`, append to body, click, remove; toast "Download started". Worker should send `Content-Disposition: attachment`, so navigation triggers a save.
- Bulk ZIP: fetch each `downloadUrl`, build `files[name] = [Uint8Array, { level: 0 }]` in `fflate`'s `zipSync` (STORE — PDF/PPTX/DOCX are already compressed), then object-URL download; report per-file failures as "N of M files couldn't be fetched".
- Clipboard: `navigator.clipboard.writeText` with a hidden-textarea `execCommand('copy')` fallback; toast success/error from the boolean. Share: `navigator.share` only when it exists.

## Data cache

```ts
const cache = new Map<string, Promise<unknown>>();
function cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit) return hit as Promise<T>;
  const p = loader().catch((err) => { cache.delete(key); throw err; });
  cache.set(key, p);
  return p;
}
```

Key by endpoint (`courses`, `resources`, `course:${slug}`, `lecturer:${id}`); delete on failure so retry works. Normalise relative `downloadUrl`/`photoUrl` against `API_BASE` (`import.meta.env.VITE_API_BASE ?? ''`).

## Fonts and iconography

- **Use the desktop product's brand pairing, self-hosted.** Find the font files in the sibling desktop repo (e.g. `cm/src/fonts/*.woff2`), copy the variable WOFF2s and their `*-OFL.txt` licences into `mobile/public/fonts/`, declare them with `@font-face` (`font-weight` range, `font-display: swap`) and add `<link rel="preload" as="font" type="font/woff2" crossorigin>` in `index.html`. Remove Google Fonts links. After a build, `dist/fonts/` should contain the same files. For KSBSA/PatroMe the pairing is **Onest** (variable 100–900, `--font-sans`, every UI surface) + **Nunito Sans** (variable 200–1000, `--font-display`, display only).
- **Role mapping — mirrors the desktop h1/h2 vs h3/h4 rule.** Screen titles, page-level section headings ("Course materials"), sheet titles, course/lecturer titles, the campaign wordmark and course codes use the display face. Group headings inside content ("Semester 1", "Lecture slides", "Courses"), row/product/file names, meta, body and all controls use the UI face. Sizes (heavier legibility scale): screen title 27px/750 tracking -0.025em; page section heading 20px/750; sheet title 19px/700, -0.02em; group heading 17px/700 on UI face at -0.015em; row title 16px/650 (`.course-title`) and 15.5px/650 (`.file-title`); meta 13px/600; course codes 13px/800; buttons 16px/700 (small 15px); inline actions 14px; chips and segmented items 14px; inputs 16px/550.
- **Re-tune anything sized for a condensed face.** The brand display face is ~30–35% wider: a 30px condensed wordmark ≈ 22px Nunito Sans. Card wordmark `clamp(19px, 5.6vw, 22.5px)` at weight 900, -0.03em, line-height 1; poster wordmark 28px/900 at line-height 0.98 with the copy column `max-width: 232px; padding: 22px 0 22px 20px` (3 lines); course codes 13px/800 blue on the same baseline row as a 16px title; level tiles 30px/800 at -0.03em. Re-check the card wordmark + name tag at 320px so they do not run into the portrait.
- Verify in the browser: `document.fonts.check('16px Onest') + ' / ' + document.fonts.check('16px "Nunito Sans"')`, and computed `fontFamily` on `body` (UI) vs `.display-title` / `.course-code` (display).
- One icon library (`lucide-react`) with one universal size and stroke: `ICON_SIZE = 20`, `ICON_STROKE = 2.2` in `lib/icons.ts`, applied to every UI icon (tab bar keeps 22px; empty-state/shield illustrations keep 28px+); tiny glyph ticks inside checkboxes stay small. Script the migration: read each file's `lucide-react` import names, rewrite `<Icon … size={N} …>` tags (`N < 28` → `ICON_SIZE`, always `strokeWidth={ICON_STROKE}`), add the import at the right `../` depth, then drop unused named imports (`noUnusedLocals` fails the typecheck otherwise). Icon buttons 44×44 with `aria-label`; row download buttons 40×40.
- File-type badges keep their own colour (PDF red, PPT orange, DOC blue) — they are content signals, not chrome accents.

## Brand mark and top bar

- **Strip the raster logo's white background once, and trim it.** A logo exported on solid white shows as a white rectangle on any tinted or dark ground. Un-matte from white per pixel, keep the logo body fully opaque, and crop the empty canvas (exports often have a large blank margin on one side that makes the mark render tiny in a fixed-height bar):

  ```python
  # Pillow. raw = 1 - min(r, g, b) / 255
  # raw <= 0.03 -> transparent
  # raw >= 0.75 -> keep original rgb, alpha 255   (solid body stays crisp, no translucency)
  # else       -> rgb' = clamp((rgb - (1 - raw) * 255) / raw), alpha' = raw * 255   (soft edges)
  # crop to img.getbbox() with ~14px transparent padding on each side
  ```
  Check composites on `#FDFDFC` and `#0E1014`; the blue disappears on dark, so also save a white silhouette from the same alpha mask (`white.putalpha(mask)`). Build the white mask with `min(1, raw / 0.75) * 255` so the body is opaque and only edges are soft. Keep both files side by side (`logo.png`, `logo-white.png`).
- **Swap the asset by theme; no white plate.** Render the transparent logo directly on the paper at 22–26px height. With two files, CSS swaps them instead of relying on `filter` (no hue shifts, and it ports to React Native where CSS filters do not exist):

  ```html
  <span class="logo">
    <img class="logo-light" src="/images/logo.png" alt="KNUST School of Business">
    <img class="logo-dark" src="/images/logo-white.png" alt="">
  </span>
  ```
  ```css
  .logo img { height: 24px; width: auto; display: block; }
  .logo .logo-dark { display: none; }
  :root[data-theme="dark"] .logo .logo-light { display: none; }
  :root[data-theme="dark"] .logo .logo-dark { display: block; }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) .logo .logo-light { display: none; }
    :root:not([data-theme="light"]) .logo .logo-dark { display: block; }
  }
  ```
  In React Native pick the source from the palette instead: `source={dark ? require('.../logo-white.png') : require('.../logo.png')}` — do not use `tintColor` on a multicolour emblem (it does not reliably work on RN Web).
  A single coloured logo can still use the token fallback: `--logo-filter: none` (light) / `brightness(0) invert(1)` (dark), applied as `filter: var(--logo-filter)`. Remove the wrapper plate's background, border and padding at the same time — padding around the logo only makes it look smaller.
- **Bar actions are 44px filled circles.** `.icon-btn { width: 44px; height: 44px; border-radius: 999px }` plus `.icon-btn-fill { background: var(--field) }`, pressing to `color-mix(in srgb, var(--field), var(--ink) 7%)` and `scale(.94)`; 20px icons. The Home bar carries one Search circle — the account lives in the Profile tab, not a header avatar. On the search screen the back circle sits at 8px left padding and the field takes the remaining width.
- **`TopBar` mirrors the Home bar:** same 58px + safe-area height, 44px filled-circle back button, centred UI-face 700 16px title at `-0.01em`, 44px filled-circle right slot. Back returns to the previous page: `navigate(-1)` when `(window.history.state as { idx?: number } | null)?.idx ?? 0` is > 0, otherwise `navigate(backTo ?? '/', { replace: true })`.

## Home hero card and search

- Card: `height: 188px; border-radius: var(--radius-hero); padding: 18px 20px; background: #004AAD` (28px corners) with a flat darker disc (`#0B3E8C`, 200px, right -40, top -30) behind the portrait — no gradients.
- Portrait: `position: absolute; right: 4px; bottom: 0; height: 94%; width: auto; object-fit: contain; object-position: bottom`. The portrait PNG has ~4% transparent headroom; at 94% that leaves ~17px of air above the head in a 188px card and crops only the lower body. Poster: `height: 96%; right: -4px; bottom: 0` inside a 300px panel.
- Copy: `display: flex; flex-direction: column; justify-content: center; height: 100%; max-width: min(210px, calc(100% - 108px))`; wordmark weight 900, `clamp(19px, 5.6vw, 22.5px)`, line-height 1, `-0.03em`; name tag `margin-top: 14px` with `flex: 1; height: 1px; rgba(255,255,255,.6)` hairlines. At 393 the wordmark is two lines; at 320 the copy column is 132px so it wraps to three lines without touching the portrait.
- Poster (About page, `/profile/about`): 300px panel at 24px radius, copy `max-width: 232px; padding: 22px 0 22px 20px; justify-content: flex-end`, wordmark 28px/900/0.98 (three lines).
- Home search is `<form role="search" className="search-field">` with a controlled `<input type="search" enterKeyHint="search">`; submit navigates to `/search?q=${encodeURIComponent(q)}` (empty → `/search`). Render a 32px blue submit-arrow button at the trailing edge only while the query is non-empty. The search screen reads `?q=` into its initial state and autofocuses its input once data resolves.

## Common screen patterns

- Course row: display-face blue code (12.5px/800) + UI-face title on one wrapping baseline row, lecturer + specialisation list as the 12px meta line, right side file count + chevron. "No files" when both counts are zero. Rows use `padding: 16px var(--row-x)` inside `.sheet-card`: light rows sit 14px inside the grey tile panel with no dividers; dark rows sit 14px inside the surface card with hairline dividers.
- File row: 36px type badge, 2-line title clamp, single meta line (`code · year · category · size`), 40px circular download button on the neutral `--control-bg` fill with an ink icon. Selection mode swaps the button for a 22px circular checkbox and sets `data-selected` for a blue-tint row.
- Segmented control: a borderless `--field` pill track (radius `var(--radius-pill)`, 4px padding), items 36px pills; the active segment is `--blue-tint` with `--blue-ink` text at weight 700 — no white pill, no shadow.
- Buttons — blue for the primary action only. `.btn` is a 48px pill (`height: 48px; padding: 0 20px; border-radius: var(--radius-pill)`); `.btn-primary` is solid `--blue` with white text; `.btn-secondary` and `.text-btn` are neutral `--control-bg` pills with ink text and ink icons (hover `--control-bg-hover`, press `--control-bg-press`, `.text-btn` presses to `scale(.96)`). `.btn-block` stretches a pill across the content width (Edit profile, Sign out). `.btn-sm` is 40px. Icon-only secondary actions get `.btn-circle` (on top of `.btn.btn-secondary`: `width: 48px; flex-shrink: 0; padding: 0`) — never Tailwind `w-12 px-0`, because `.btn`'s unlayered `padding: 0 20px` beats the utility, leaves 8px of content width and flex-shrinks the icon to a sliver; `.file-dl` is a 40px `--control-bg` circle with an ink icon; bar `.icon-btn` is a 44px circle on `--field`; the selection dock is a 24px-radius ink bar with a pill Download ZIP button. `--blue-tint` is state-only (selected chip/segment/row/option, active tab, answered tiles, focus ring).
- Filter option cards: 48px tall, radius 16px; selected is blue-tint fill + blue border + check, unselected is a borderless `--field` fill.
- Shape scale: cards/tiles 20px (`--radius-card`), rows 16px hover radius, campaign card 28px (`--radius-hero`), poster 24px, sheets 32px top corners (`--radius-sheet`), toast 18px, skeletons 14px. Search fields (48px tall), chips (38px), segmented controls and all buttons are full pills.
- Skeletons are static `--field` blocks, not looping shimmer.
- Empty states: plain ink 30px icon with `ICON_STROKE` (no circle plate), 15px semibold title, one-line statement of fact, optional one-line hint and one action button.
- Empty section notes ("No past questions for this course yet.") are plain muted text with vertical padding — do not wrap one-line absences in a card.

## Account profile page

Compulsory Google account in the mobile app only (the website stays open). `src/lib/auth.ts` (GIS script + credential checks + session store), `src/lib/authContext.tsx` (`AuthProvider` / `useAuth`), `src/components/RequireAuth.tsx` (gate), `pages/SignInPage.tsx`, `pages/CompleteSignup.tsx`, `src/lib/profile.ts` (`UserProfile` with `sub` + `googlePhoto`). The profile exists only for a signed-in Google account; there is no signed-out Profile view.

- **Signed-in layout**, top to bottom:
  1. **Identity tile** (`sheet-card p-5`): 80px avatar `<button aria-label="Change profile photo">` — `profile.photo ?? profile.googlePhoto` `<img class="h-full w-full object-cover" referrerPolicy="no-referrer">` or `initialsFor(name)` on a `--control-bg` circle — with a 28px camera badge (`bg-surface`, hairline, ink `Camera` 20px) at bottom-right; name (22px display bold), email (13px `ink-2`), meta `Level · reference` (13px muted); full-width `Edit profile` `.btn.btn-secondary.btn-block`.
  2. **Results panel** (`sheet-card divide-line`): a `My results` course-row link → `/quizzes/results`, then either a 3-column stats strip from stored submissions — Attempts / Quizzes / Average % — with 20px display extrabold values and 12.5px muted labels, or `No attempts yet.` + `Browse quizzes` secondary pill.
  3. **Inline Settings section** (`ProfileSettings`): `section-title` "Settings", then one `.sheet-card.divide-line` stacking Appearance (15px label + `.segmented` System / Light / Dark A / Dark B) over Download folder (course-row: label, folder name or `Browser default`, `Choose` pill).
  4. **About row** (`sheet-card divide-line` + course-row) → `/profile/about`.
  5. **Sign out** `.btn.btn-secondary.btn-block` → confirm `Sheet` ("Sign out?" — `Sign in again with Google to get back in. Your profile and quiz results stay on this device.`); `signOut()` clears the session only (profile stays, bound to its Google `sub`) and the gate returns to `/sign-in`.
- **Edit profile sheet** (`AccountSheet`, edit-only): read-only `Full name` / `Email` rows in a `sheet-card divide-line` ("From your Google account."), Level segmented, optional reference number, `Remove photo` (only when a custom photo exists), `Saved on this device.`, footer Cancel / `Save changes`.
- **Sign-in / onboarding screens**: `SignInPage` is a full-page public route — flat `#004AAD` three-slide editorial deck (`AuthStage`) above a surface panel (`Welcome` badge, `Sign up to KSBSA` ⇄ `Sign in to KSBSA`, 50px blue Google pill, switch line, `Need help? Contact`); `CompleteSignup` is shown in place by the gate only for a Google account without a saved profile — compact blue stage (`Welcome` / `ONE LAST STEP`) above the panel form (identity line, `Full name`, `Level`, optional reference, `Create account`, `Use another Google account`).
- **Avatar upload**: validate `file.type.startsWith('image/')` and a ~20 MB cap; fill the canvas white first (transparency flattens cleanly), centre-crop to 256×256 (`scale = max(256/w, 256/h)`), `toDataURL('image/jpeg', 0.86)` (~5–15 KB, safe in localStorage) and save it on the profile as `photo`. The photo is the avatar in the identity tile; the Profile tab is the only account entry point (the Home header carries no avatar button). `Remove photo` lives in the edit sheet when `photo` is set; the edit sheet only owns the text fields, so merge `photo` back when saving (`{ ...next, photo: existing?.photo }`).
- **Prefill**: quiz check-in initialises name and reference from `readProfile()` — behind the gate a profile is always present.
- **Testing the upload in the harness** without a file dialog: draw a canvas, `const blob = await new Promise(r => c.toBlob(r, 'image/png'))`, wrap it in `new File([blob], 'me.png', { type: 'image/png' })`, add to `new DataTransfer()`, assign `input.files = dt.files` and dispatch `new Event('change', { bubbles: true })`; then assert the stored `photo` data URL and the avatar `<img>`.
