# Native shell (`apps/consumer/native`) — the preview IS the app

The user's requirement (verbatim intent): *"let's build the mobile preview and now let's make that preview as an app, screen for screen."* The preview at a 393px viewport is the same HTML/CSS/JS a phone loads; the shell must not re-implement any screen in React Native. Do not go back to hand-written RN screens (`ui.tsx`-style) — any RN rewrite is a simplified reinterpretation that drifts from the approved design.

## Architecture

- `app/index.tsx` — the whole app:
  - `phase: 'loading' | 'signed-out' | 'app'`.
  - signed-out → `components/SignInView.tsx` (RN port of the web deck: 3 slides in a horizontal paging `ScrollView` = swipes, 4800 ms auto-advance, 6px/20px dots, burst + sparks + discs + tilted prints + Sem 1/Sem 2 seal drawn with `react-native-svg`; slide positions mirror `.auth-*` CSS at 393dp: wordmark top safe+36; slide 2 burst 420 right −104 top 6, disc 300 right −80 top 172, student height 72.5% right −104; slide 3 disc 250 left −72 bottom −70, rings 236 right −88 bottom −94, sheet left 26 top 198, papers left −18 bottom 74, seal left 190 bottom 148).
  - Google button → `WebBrowser.openAuthSessionAsync(`${WEB_APP_URL}/sign-in?native=1`, 'ksbsa://auth')`. The tab shows only the panel (no deck) → Google picker → `ksbsa://auth?session=<encoded JSON>`. Result URL and the `Linking` `url` event are both parsed (`parseSessionFromUrl`).
  - app → `<WebView source={{ uri: `${WEB_APP_URL}/` }}>` with `key={`${sub}:${signedInAt}`}`, `injectedJavaScriptBeforeContentLoaded={seedScript}`, status-bar inset padding (web `env(safe-area-inset-*)` reports 0 inside a padded WebView; the shell pads top/bottom with RN insets instead), `onMessage` for `ksbsa:signed-out` / `ksbsa:session` / `ksbsa:back-root`, `onShouldStartLoadWithRequest` (allow app + google accounts + API hosts; `mailto:`/`tel:` via Linking; other http via `WebBrowser.openBrowserAsync`).
  - Hardware back: `injectJavaScript` checks `window.history.state.idx > 0` → `history.back()`, else tells RN `ksbsa:back-root` → `BackHandler.exitApp()`.

## Storage migration — the pitfall that caused a second onboarding loop

The WebView has its own empty `localStorage`. Seeding only the session makes the web app think the student has never onboarded (`RequireAuth`: session without profile → `CompleteSignup` at `/`, the "ONE LAST STEP" screen). The shell must seed the full archive from AsyncStorage (written by the old native build) **before the page boots**:

| key | content | note |
| --- | --- | --- |
| `ksbsa-mobile:session` | session JSON (current deep-link/state session wins) | |
| `ksbsa-mobile:profile` | active profile JSON | web `StudentLevel` = `level-100` / `level-200` / `level-300` |
| `ksbsa-mobile:profiles` | `{ [sub]: profile }` map | backfill from `profile` when absent |
| `ksbsa-mobile:theme` | `system` / `light` / `dark` / `dark-b` | plain string, not JSON |

Rules: write a key **only if `localStorage.getItem(k) === null`** (never overwrite what the web app stored); inject with `injectedJavaScriptBeforeContentLoaded`; remount the WebView on a new `signedInAt` so the script runs again. Web app shape in `web/src/lib/profile.ts` / `auth.ts` / `theme.tsx` is canonical.

## Web-side hooks the shell relies on

- `SignInPage`: `nativeBridge = searchParams.get('native') === '1'` → renders `<div className="auth-page auth-page--native">` without `<AuthStage />`; redirects to `ksbsa://auth?session=<uri-encoded JSON>` when a session exists in native mode.
- `authContext.tsx`: `notifyNative({type:'ksbsa:session', session})` after sign-in, `notifyNative({type:'ksbsa:signed-out'})` in `signOut()`.
- Don't change storage key names or `StudentLevel` values without updating the native shell seed.

## Build / release

- Push to `main` of `deloyd-axe/ksbsa-app` → `Deploy web to GitHub Pages` + `Android release APK` (tag `android-v<run>`, asset `ksbsa-app-android-v1.0.0.apk`, ~15–20 min).
- **The APK always shows the live Pages site** → a web deploy must be live for a new APK's UI to be current. Updating only the shell without the web fix keeps the old UI.
- `react-native-webview` 14 typings collapse to `never` under RN 0.88 (`tsc` "No overload matches"); the shell casts `RNWebView` to a minimal `ComponentType<WebViewProps & { ref }>` — keep the cast. `expo-status-bar` v58 has no `translucent` / `backgroundColor` props.

## Safe area, theme and bridge (2.7.0)

**Never pad the WebView in React Native.** With edge-to-edge the WebView already starts at y=0 and its page reports `env(safe-area-inset-top)` for the cutout even when pushed down — RN padding doubles the gap (seen as a ~40dp band above the logo on device). The shell stays full-bleed and the boot script pins the CSS vars:

```
:root{--safe-top: <insets.top>px !important; --safe-bottom: <insets.bottom>px !important;}
```
(append a `<style id="ksbsa-shell-style">` to `document.head || document.documentElement`; `!important` is required because tokens.css loads after the injection).

**Theme.** WebView `prefers-color-scheme` remains light even when the app is dark (app.json already has `userInterfaceStyle: automatic` + `edgeToEdgeEnabled: true`). The boot script runs `syncTheme()` at start and on a `MutationObserver` of `html[data-theme]`: if the attribute is absent (web mode `system`) set it to the RN `useColorScheme()` value (`'dark'`/`'light'`). Explicit `data-theme="light|dark|dark-b"` is left alone. StatusBar style = `isDark ? 'light' : 'dark'`; RN root bg = `#FDFDFC` / `#0E1014`.

**API.** Production web + APK call `https://ksbsamaterials.vercel.app` (`VITE_API_BASE` in the web workflow; dev keeps the Vite proxy). Public API + `/coursematerial/*` must answer with `Access-Control-Allow-Origin: *` — the portal's `vercel.json` headers do this at the edge (auto-deployed from the `ksbsa-resource-portal` repo) and `worker/index.ts` carries the same headers (`PUBLIC_CORS_HEADERS`, `withPublicCors`) for a future worker deploy.

**`window.KSBSAStorage` bridge** (page → `ksbsa:bridge` message → `lib/nativeBridge.ts` → `__ksbsaBridgeResolve(id, ok, payload)`):

| method | native implementation |
| --- | --- |
| `pickDownloadFolder` | SAF `StorageAccessFramework.requestDirectoryPermissionsAsync()`; URI in AsyncStorage `ksbsa-mobile:download-folder-uri`; returns `{ name: last tree segment }` |
| `saveFile {name,mimeType,base64}` | `createFileAsync(uri, name, mimeType)` + `writeAsStringAsync(fileUri, base64, {encoding: Base64})` (expo-file-system/legacy) |
| `shareFile {name,mimeType,base64}` | write to `cacheDirectory`, `Sharing.shareAsync` (ZIP fallback with no folder — blob anchors cannot download in a WebView) |
| `clearDownloadFolder` | remove the URI key |
| `navigator.share` | `Share.share({ title, message: text + url })` — makes FileSheet's Share button visible |

`react-native-webview` Android already provides `<input type=file>` (photo picker) and `setDownloadListener` → DownloadManager for plain https downloads. Do not remove the `KSBSAStorage` injection: without it `canChooseFolder()` is false and the Download folder row has no Choose button.

## Theme, scale and session mirror (2.8.0)

- **Device scheme**: the shell writes `window.__ksbsaShell.scheme = 'light'|'dark'` in `injectedJavaScriptBeforeContentLoaded` and, on `useColorScheme()` changes while the WebView is mounted, injects `window.__ksbsaShell.scheme = …; window.dispatchEvent(new CustomEvent('ksbsa-scheme',{detail:{scheme}}))`. `web/src/lib/theme.tsx` prefers that value over `matchMedia`; it always sets `data-theme` to the resolved palette (`light`, `dark`, `dark-b`) and posts `{type:'ksbsa:theme', resolved, mode}`. The shell sets `StatusBar style` and the root background from `resolved`, never from the system scheme. Do NOT re-add a `MutationObserver` on `data-theme` in the shell — the page owns the attribute now.
- **Design scale**: page viewport meta is `width=393`; the shell passes `scalesPageToFit` (Android sets `loadWithOverviewMode` + `useWideViewPort`) and injects `--safe-top`/`--safe-bottom` in **design px**: `insets.top × 393 / windowWidth`. RN must not pad the WebView. Native `SignInView` authors at 393 inside `transform: scale(renderWidth / 393)` (layout `onLayout` values stay in design units; divide `insets` by the scale for `safeTop`/`safeBottom`).
- **Profile mirror**: web `saveProfile()` posts `{type:'ksbsa:profiles', profile, profiles}`; the shell stores them in AsyncStorage `ksbsa-mobile:profile` / `ksbsa-mobile:profiles` (seeded back into localStorage only when the key is null). This is the backup that stops "sign out → sign in → onboarding again" when WebView storage is cleared. No Clerk: Google `sub` + the device archive is the account model.
- **Theme colours in the shell**: `LIGHT_BG #FDFDFC`, `DARK_BG #0E1014`; app bg behind the transparent status bar follows the same resolved theme.
