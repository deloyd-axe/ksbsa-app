# KSBSA phone app — preview frame & phone scaling spec

Hand-off spec for any agent working on this (or another) consumer project that shares the
KSBSA mobile design system. It states **exactly** how the screens are laid out inside the
desktop preview phone frame, and the **exact rules** that make the final app (web + native
WebView shell) open on any phone looking 1:1 like the preview.

Source of truth: `apps/consumer/web` (the preview, the live site and the APK all run this
one codebase).

---

## 0. TL;DR — the two rules that matter

1. **The design space is 393 × 852 CSS px** (iPhone-14-ish logical viewport). Every screen
   is authored in that space only. Nothing is authored "responsively" for other widths.
2. **A phone never reflows that design.** Phones lay the page out at exactly 393 CSS px wide
   (`<meta name="viewport" content="width=393, …">`) and then scale the whole rendered page
   **uniformly** to the phone's physical width (`scale = deviceWidthDp / 393`). Text, spacing,
   icons, line breaks, tab bar and every element keep their preview proportions — no stretch,
   no crop, no reflow, no "more/less content per row". Only the vertical amount of page
   visible changes (layout height = `deviceHeightDp / scale`), which is why the same page is
   scrollable to the same content on every phone.
3. **Non-phones never get that scale.** Desktop/tablet/TV get the **preview frame**
   (`DeviceStage`) or, for narrow non-phone windows, the centered `mobile-viewport` column
   (`min(100vw, 480px)`). "Scale-to-fit" is a phone-only rule.

---

## 1. The preview frame (desktop) — exact construction

Rendered by `Root()` in `src/main.tsx` when

```
window.matchMedia('(min-width: 820px) and (min-height: 620px)').matches
and the URL does not contain `?mobile`
```

otherwise the plain phone layout (`mobile-stage` → `mobile-viewport`) is rendered. The
preview frame is the default desktop experience and is what every screen was approved in.

### 1.1 Geometry (all numbers are constants in `src/components/DeviceStage.tsx`)

| Thing | Value |
| --- | --- |
| Frame artwork | `public/device/frame.png`, laid out at **420 × 864** px (`FRAME_W`, `FRAME_H`) |
| Screen cut-out inside the 210 × 432 artwork | `left 10/210`, `top 8/432`, `width 189/210`, `height 413/432` |
| Resulting screen rect in frame px | **left 20, top 16, 378 × 826** (`SCREEN_W`, `SCREEN_H`) |
| Logical (design) viewport | **393 × 852** px (`LOGICAL_W`, `LOGICAL_H`) |
| Inner scale | `min(378/393, 826/852)` = **0.961832** (`INNER_SCALE`) |
| Frame fit scale | `min(1, (stageHeight − 40) / 864, (stageWidth − 40) / 420)`, floor **0.45** (`scale` state) |
| Screen radius | `border-radius: 48px`, background `var(--paper)` |

DOM produced by `DeviceStage.tsx`:

```
.device-stage                      (min-height:100dvh; centre; background var(--stage); overflow hidden)
  .device-frame                    (420×864; transform: scale(frameFit) ; origin centre)
    .device-screen                 (absolute; left 20px; top 16px; width 378px; height 826px;
                                    radius 48px; overflow hidden; background var(--paper); flex centre)
      .device-viewport             (393×852; transform: scale(0.961832); origin centre; overflow hidden)
        <FramedContext.Provider value={true}>
          <App />                 → .app-root   height:852px; width:393px
            <StatusBar />          (fake status bar, only when framed)
            …routes…
            <HomeIndicator />      (only when framed)
    img.device-frame-img           (absolute inset 0; 100%; z-index 50; pointer-events none; the bezel PNG)
```

The whole preview is measured with a `ResizeObserver` on `.device-stage`; the frame scale is
capped at 1 (never enlarges beyond 420×864) and re-fits when the window resizes.

### 1.2 The fake chrome inside the frame (only rendered when `framed === true`)

- `framedOffsets` (`DeviceStage.tsx`) is applied inline on `.app-root` as CSS custom properties:
  - `--safe-top: 64px`  ← the fake status-bar height
  - `--safe-bottom: 20px` ← the home-indicator zone
- `<StatusBar />` (`.status-bar`): `position:absolute; top:0; left:0; right:0; z-index:45;
  height:64px; padding:32px 26px 0; flex space-between; pointer-events:none; color: var(--ink)`.
  Content: `9:41` (15px/700, tabular) and lucide `Signal` 15 / `Wifi` 15 / `BatteryFull` 21.
- `<HomeIndicator />` (`.home-indicator`): `bottom:8px; centred; 134×5px; radius 999;
  background var(--ink); opacity .85; z-index 80`.
- `FramedContext` (`src/lib/framed.ts`, `useFramed()`) tells components they are inside the
  frame (e.g. `App` renders the fake chrome, `useStableTitle` etc.). Nothing else changes
  inside the frame — the app itself is the same component tree as on a phone.

### 1.3 Frame vs phone — what is only the frame's

| | Preview frame (desktop) | Phone (browser or APK) |
| --- | --- | --- |
| Status bar | fake `.status-bar` (9:41 + icons) | real OS status bar; icons coloured by the shell / browser |
| Home indicator | fake `.home-indicator` | real OS gesture bar (area excluded with `--safe-bottom`) |
| `--safe-top` source | inline `64px` (`framedOffsets`) | `env(safe-area-inset-top, 0px)` in a mobile browser; injected in design px by the native shell |
| `--safe-bottom` source | inline `20px` | `env(safe-area-inset-bottom, 0px)` / injected |
| Layout size | `.device-viewport .app-root { width:393px; height:852px }` | `width:393 CSS px` (viewport meta), height = `deviceHeight × 393 / deviceWidth` |
| App code | identical | identical |

---

## 2. The phone rule — final app on any phone

These rules are what make a 360dp Android, a 393dp Pixel, a 430dp Pro Max and an iPhone SE
all show the same screen, screen for screen.

### 2.1 Viewport meta (`index.html`) — fixed design width, no `initial-scale`

```html
<meta name="viewport"
      content="width=393, viewport-fit=cover, interactive-widget=resizes-content" />
```

- `width=393` makes every phone's **layout viewport exactly 393 CSS px**, independent of the
  device. The browser then zooms the page to fit the physical screen width
  (`visual scale = deviceWidthDp / 393`). Chrome for Android, iOS Safari and the Android
  WebView (`scalesPageToFit`) all do this.
- **Do NOT add `initial-scale=1`** — on a 360dp phone that would show a 360px window of a
  393px page (the cropped look we had before), not a scaled-down 393 page.
- **Do NOT add `maximum-scale=1` or `user-scalable=no`** — pinch-zoom stays available.
- Keep `viewport-fit=cover` (needed for `env(safe-area-inset-*)` in a browser) and
  `interactive-widget=resizes-content` (keyboard resizes the layout instead of overlaying).

### 2.2 The scale table (what "scale to fit" produces)

`scale = deviceWidthDp / 393`. Layout height = `deviceHeightDp / scale`.

| Phone width (dp) | Visual scale | e.g. 800dp-tall phone → layout height |
| --- | --- | --- |
| 320 | ×0.814 | 983 CSS px |
| 340 | ×0.865 | 925 CSS px |
| 360 (most Androids) | ×0.916 | 873 CSS px |
| 375 (iPhone SE/mini) | ×0.954 | 838 CSS px |
| 384 | ×0.977 | 819 CSS px |
| 390 (iPhone 14) | ×0.992 | 806 CSS px |
| **393 (design ref)** | **×1.000** | **800 CSS px** |
| 412 (Pixel 7) | ×1.048 | 763 CSS px |
| 430 (Pro Max) | ×1.094 | 731 CSS px |

Notice the layout viewport height lands at ≈800–980 CSS px for every common phone — nearly
the preview's 852px — so the visible content per screen matches the preview on all of them;
only segment height differs slightly and the page scrolls normally.

### 2.3 On-screen behaviour rules (what must stay true)

1. **Author everything at 393 wide.** No `min-width` above 393, no fixed widths > 393, no
   horizontal scroll (`document.documentElement.scrollWidth` must equal 393 inside the app).
   Use flex/grid that fills `100%` of the 393 column.
2. **No reflow media queries for phone widths.** Do not add `@media (max-width: …)` that
   reorganises layout for smaller phones — the phone scale already makes the 393 layout fit.
   (Hover/pointer media queries for desktop polish are fine.)
3. **No transforms/zoom on `body`/`html` in CSS** — the browser/WebView already scales.
4. **Scroll inside `.page-scroll`, not the page.** `.app-root` is `height: 100%; overflow:
   hidden; display:flex; flex-direction:column`, pages own their scroll region (the tab bar
   and top bars stay put).
5. **Safe areas always through the variables**: top bars use
   `padding-top: calc(var(--safe-top) + N)`, bottom-fixed UI uses
   `padding-bottom: calc(var(--safe-bottom) + N)`. Never hardcode a status-bar height.
6. **Portrait only.** Native shell locks `orientation: portrait` (app.json) and
   `supportsTablet: false`. The web layout is a portrait phone design; do not design
   landscape variants.
7. **Fixed overlays** (toast, download tray, sheets) position relative to the 393 viewport:
   - toast: `bottom: calc(var(--safe-bottom) + 84px)` (above the tab bar)
   - download tray: `bottom: calc(var(--safe-bottom) + 78px)` on tab pages, `+ 14px` elsewhere
   - sheets/docks: `padding-bottom: calc(10–20px + var(--safe-bottom))`
8. **Font sizes stay in CSS px at 393** (e.g. 16px body, 26–32px display titles, tab label
   `clamp(10px, 2.8vw, 11px)`) — they scale with the page automatically; do not use `vw`
   for layout-critical sizes except such clamps.
9. **Images:** CSS-sized (no fixed pixel widths that overflow), `object-fit` for media; they
   scale with the page. Device pixel ratio is handled by the OS scaling + `srcset`/webp.
10. **No per-device tweaks** (no UA sniffing for phone widths, no `navigator.userAgent`
    layout branches). One layout + one uniform scale.

### 2.4 The three environments and how insets arrive

| Environment | How the 393 layout is produced | `--safe-top` / `--safe-bottom` |
| --- | --- | --- |
| Desktop preview (`≥820×620`, no `?mobile`) | `.device-viewport` fixed 393×852, scaled `0.961832` inside the frame | inline `64px` / `20px` (`framedOffsets`) |
| Phone browser / PWA (`http://127.0.0.1:5174` on the phone, or the live Pages URL) | viewport meta `width=393` → 393 CSS px, browser scales to phone width | `tokens.css`: `env(safe-area-inset-top/bottom, 0px)` (CSS px in the 393 space) |
| Native APK (Expo WebView shell) | viewport meta `width=393` + `scalesPageToFit` → WebView lays out 393 CSS px and scales to the screen | shell injects `<style id="ksbsa-shell-style">:root{--safe-top:Xpx !important;--safe-bottom:Ypx !important;}</style>` before page scripts, with **X = insets.top × 393 / windowWidthDp**, **Y = insets.bottom × 393 / windowWidthDp**; the WebView is full-bleed (no RN padding) behind a transparent status bar |

Why the conversion: `insets` are in device dp; the page lives in 393-design px. One design
px is `windowWidthDp / 393` dp, so dp → design px multiplies by `393 / windowWidthDp`
(360dp phone, 40dp status bar → `40 × 393/360 = 43.7px` design px).

**Never** pad the WebView in React Native as well — the page already reserves
`--safe-top`, and Android WebView reports `env(safe-area-inset-top)` even when offset
(that produced the old ~40dp extra gap at the top).

### 2.5 Theme + status bar rules (phone)

- `ThemeMode = 'system' | 'light' | 'dark' | 'dark-b'`, stored in `localStorage
  'ksbsa-mobile:theme'`, **default `system`**.
- `System` = the real device scheme, live: in the shell from React Native `useColorScheme()`
  (`window.__ksbsaShell.scheme` at boot + `ksbsa-scheme` CustomEvent on change), in a browser
  from `prefers-color-scheme`. Never a hardcoded dark.
- `ThemeProvider` **always** writes the resolved palette on `<html data-theme="light|dark|dark-b">`
  (System → `light`/`dark`); CSS tokens key off `[data-theme=…]`, not the media query. An
  inline script in `index.html` sets `data-theme` before first paint (no white flash).
- The page posts `{type:'ksbsa:theme', resolved:'light'|'dark', mode}`. The native shell sets
  the **status bar icon style from `resolved`** (`light` page → dark icons; dark page → light
  icons) and the root background (`#FDFDFC` / `#0E1014`). The status bar therefore always
  matches the app theme, never the system's.

### 2.6 The native shell contract (APK)

- `native/app/index.tsx` renders the RN **sign-in deck** while signed out, then a full-bleed
  `react-native-webview` loading the live web app (`https://deloyd-axe.github.io/ksbsa-app/`).
  The web app IS the app; no screen is re-implemented in RN.
- WebView props: `scalesPageToFit` (Android's `loadWithOverviewMode` + `useWideViewPort`),
  `originWhitelist=['*']`, `javaScriptEnabled`, `domStorageEnabled`, `sharedCookiesEnabled`,
  `overScrollMode="never"`, `setSupportMultipleWindows={false}`.
- Boot script (`injectedJavaScriptBeforeContentLoaded`, runs before page JS):
  1. seed `localStorage` (only keys that are `null`) from the AsyncStorage archive:
     `ksbsa-mobile:session`, `:profile`, `:profiles`, `:theme` — plus the current session;
  2. set `window.__ksbsaShell.scheme`;
  3. add the `#ksbsa-shell-style` style with the design-px safe insets;
  4. install `window.KSBSAStorage` (Android SAF folder picker, save, share, clear) and
     `navigator.share` over a `ksbsa:bridge` postMessage/`__ksbsaBridgeResolve` bridge.
- Messages page → shell: `ksbsa:theme`, `ksbsa:profiles` (mirror archive into AsyncStorage),
  `ksbsa:session`, `ksbsa:signed-out`, `ksbsa:back-root` (exit at history root), `ksbsa:bridge`.
  Hardware back walks `window.history.state.idx` first.
- The native sign-in deck (`native/components/SignInView.tsx`) is authored in the same 393
  design space and rendered inside `View { width:393, height: renderH/scale,
  transform:[{scale: renderW/393}], transformOrigin:'left top' }`; `safeTop = insets.top /
  scale`, `safeBottom = insets.bottom / scale`. Its slide positions mirror the web `.auth-*`
  CSS at 393 (wordmark `top: safeTop+36`; burst 420 `right:-104 top:6`; disc 300 `right:-80
  top:172`; student `height:72.5% right:-104`; slide-3 disc 250 `left:-72 bottom:-70`;
  rings 236 `right:-88 bottom:-94`; sheet `left:26 top:198`; papers `left:-18 bottom:74`;
  seal `left:190 bottom:148`).
- Release: push `main` → `Android release APK` workflow → tag `v1.1.0` asset
  `ksbsa-app-android-v1.1.0.apk`. The APK loads the live site, so web changes ship without a
  rebuild; only shell/native changes need the APK rebuilt.

---

## 3. Non-phone screens (tablet / desktop / TV)

- The preview frame is a **desktop-only** presentation of the 393×852 app. It must never be
  taken as a responsive desktop layout.
- Rule: **the 393→width scaling applies to phones only.** Tablets, desktops and TV browsers
  must not stretch the 393 layout across their width. They show the frame (`DeviceStage`) at
  `(min-width: 820px) and (min-height: 620px)`, or the centred `mobile-viewport`
  (`width: min(100vw, 480px)`) in narrower windows — both are centred phone-shaped columns.
- `?mobile` on any URL forces phone layout on desktop (for debugging without the frame);
  `?theme=light|dark|dark-b|system` forces a theme.
- Note / known gap to close if tablet support matters: a tablet browser (≈600–819 CSS px
  wide, portrait) currently falls into `mobile-stage` and its `width=393` meta will scale the
  phone layout up to the tablet width. If tablet traffic matters, either lower/extend the
  frame breakpoint with a `(pointer: coarse)`/tablet check or render the centred 393 column
  with `max-width: 393px` and no scale-up. The phone rule itself stays unchanged.

---

## 4. Files of record — copy these to replicate the preview in another project

In `apps/consumer/web`:

| File | Role |
| --- | --- |
| `index.html` | viewport meta `width=393, viewport-fit=cover, interactive-widget=resizes-content`; pre-paint theme script; font preloads; manifest |
| `src/main.tsx` | `Root()` — frame vs phone switch (`(min-width: 820px) and (min-height: 620px)`, `?mobile`); service-worker registration (PROD) |
| `src/App.tsx` | `framed ? framedOffsets : undefined` on `.app-root`; renders `<StatusBar/>` + `<HomeIndicator/>` when framed; provider stack (Theme → Toast → Download → Auth) |
| `src/components/DeviceStage.tsx` | frame geometry constants, `ResizeObserver` fit, fake `StatusBar`/`HomeIndicator`, `framedOffsets`, `useStableTitle` |
| `src/lib/framed.ts`, `src/lib/useMediaQuery.ts` | framed context + media-query hook |
| `src/index.css` | `.device-stage/.device-frame/.device-screen/.device-viewport/.device-frame-img`, `.app-root` + `.device-viewport .app-root`, `.status-bar`, `.home-indicator`, `.mobile-stage`, `.mobile-viewport`, `.page`, `.page-scroll`, `.tab-bar`, `.toast`, `.download-tray` |
| `src/design/tokens.css` | `--safe-top: env(safe-area-inset-top, 0px)`, `--safe-bottom: env(safe-area-inset-bottom, 0px)`, all colour tokens (light / dark / dark-b) |
| `public/device/frame.png` | phone bezel artwork (210×432 source, drawn at 420×864) |
| `src/lib/theme.tsx`, `src/lib/nativeShell.ts` | resolved theme pinning + shell scheme/`ksbsa:theme` bridge |
| `public/sw.js` + `src/main.tsx` | asset caching (hashed `/assets/` cache-first, `/images|fonts|device/` SWR, navigations network-first, API/Supabase untouched) |
| `apps/consumer/native/app/index.tsx`, `components/SignInView.tsx`, `lib/{webapp,nativeBridge}.ts` | the APK shell contract above |

Start the preview:

```bash
cd apps/consumer/web
npm install
npm run dev            # http://127.0.0.1:5174  (desktop ≥820×620 shows the frame; add ?mobile to see the phone column)
```

Verification checklist (must all hold):

- In the frame: `.device-viewport` computed size 393×852, transform `scale(0.961832)`;
  `.device-frame` 420×864 scaled by `min(1,(H−40)/864,(W−40)/420)`.
- On any phone (browser or APK): `window.innerWidth === 393`, `window.innerHeight ===
  deviceHeight × 393 / deviceWidth`, `visualViewport.scale === deviceWidth / 393`.
- `document.documentElement.scrollWidth === 393` on every route (no horizontal overflow).
- `getComputedStyle(document.documentElement).getPropertyValue('--safe-top')` →
  `64px` in frame, `env(...)` value in browser, `insets × 393/windowWidth` px in the APK.
- Same text line breaks and same per-row element count as the preview on a 360dp and a
  430dp phone (screenshot diff against the frame at 393×852 scaled to the device).
- Status bar icon colour matches the page theme in Light, Dark A, Dark B; System follows a
  live OS dark-mode toggle while the app is open.

---

## 5. Pitfalls that already cost us a cycle (do not repeat)

1. **Re-implementing screens in React Native** → drifts instantly (the first APK). The app is
   the web code; the native layer is only the WebView shell + sign-in deck + bridges.
2. **`width=device-width, initial-scale=1`** → on narrower phones the 393 layout is cropped
   (the `search?q=Banking` header bug). Fixed width only, never `initial-scale`.
3. **RN padding + CSS `env(safe-area-inset-*)`** → double status-bar gap. The shell is
   full-bleed and passes safe insets in design px.
4. **`prefers-color-scheme` in the Android WebView** → stays light in dark mode. The shell
   owns the scheme; the page pins `data-theme`.
5. **Removing `data-theme` for "System"** → leaves WebView/status-bar guessing. Always write
   the resolved palette.
6. **Relying on the WebView's empty storage** for profiles → onboarding loop returns. The
   shell mirrors the profile archive to AsyncStorage and seeds it back.
7. **Device-specific CSS** (media queries for phone widths, per-brand tweaks) → forbidden.
   One 393 layout, uniform scale.
