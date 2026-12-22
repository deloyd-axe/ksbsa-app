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
