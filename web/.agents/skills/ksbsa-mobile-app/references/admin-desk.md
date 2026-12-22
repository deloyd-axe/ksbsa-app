# Admin Resource Desk — live web app + native shell

The admin app (`apps/admin`, repo `deloyd-axe/ksbsa-admin-app`, package `com.deloydaxe.ksbsaadmin`) uses the same architecture as the student app: **one web app is the single source of truth; the phone is a thin WebView shell**.

## Where things live

| Piece | Location |
| --- | --- |
| Live desk web app (deployed) | `ksbsa-resource portal/desk/` (portal repo) → **https://ksbsamaterials.vercel.app/desk/** |
| Portal Vite entry | `vite.config.ts` `build.rollupOptions.input`: `main: index.html`, `desk: desk/index.html` → `dist/desk/index.html` + hashed assets |
| Static desk assets | `public/desk/{fonts,brand,sw.js,manifest.webmanifest}` |
| Design source / mock preview | `apps/admin/prototype/` + `preview.html` (unchanged; `?role=&signedin=1&theme=` still work for design review) |
| Native shell | `apps/admin/ksbsa-admin-mobile/App.tsx` + `lib`-less constants; formerly a hand-written RN port (`src/` deleted) |
| Portal auth handoff | `ksbsa-resource portal/src/pages/AdminPage.tsx` — on mount, if `sessionStorage['ksbsa-desk'] === '1'`, `location.replace('/desk/' + location.search)` |

## Why the desk lives on the portal's Vercel origin

- `/api/*` is rewritten to the worker from the same origin → the admin session **cookie** is first-party and every `fetch('/api/admin/…', {credentials:'include'})` works without CORS or worker changes.
- The worker's OAuth callback is hardcoded to redirect to `${PUBLIC_SITE_URL}/admin`. `AdminPage` bounces that tab back to `/desk/` using a **`sessionStorage` flag** the desk sets at boot — per-tab, so desktop admins on `/admin` are never redirected. `?auth_error=…&auth_email=…` is forwarded and shown on the desk sign-in screen (non-invited account → "not on the admin list yet", with the request-access form below).
- GitHub Pages can't host it (different origin → no cookies), and the admin repo is private. Pushing the portal repo auto-deploys via Vercel.
- `vercel.json` catch-all rewrite excludes `desk/`: `"/((?!api/|coursematerial/|desk/).*)"`.

## Desk app wiring (`desk/app.js`, `desk/live.js`, `desk/shell.js`)

- `desk/live.js` imports the portal's own `../src/lib/api.ts` + `../src/lib/constants.ts`; `desk/app.js` imports `optimizeDocumentForUpload` from `../src/lib/optimizer` (no duplicated API or compression code). API calls: session, logout, stats, courses CRUD, resources list/patch/delete, upload-ticket + XHR multipart upload (progress), allowlist add/role/remove, access requests submit/approve/decline.
- State is plain arrays mapped 1:1 from API shapes (`session`, `courses`, `resources` sorted `createdAt` desc, `allowlist`, `accessRequests`, `liveStats`). `computeStats` returns `state.liveStats` when signed in.
- Boot: `bootDesk()` → `GET /api/auth/session`; authenticated → load live data → Overview; otherwise sign-in stage. `?auth_error` maps to sign-in messages.
- Sign-in "Continue with Google" → `location.assign('/api/auth/google')`. The preview passcode UI is **gone** (prod worker is `AUTH_MODE=google`).
- Uploads: real `<input type=file>` (multiple) → `addQueueItem({file})` → `runOptimization` (optimizer `'auto'`, `stripVideos` option; statuses `optimizing → ready | blocked | error`) → `startUploading` posts ticket + XHR `FormData` (`file, courseId, title, description, section, category, academicYear, optimizationMode, originalSizeBytes`) to `uploadUrl` with `Authorization: Bearer <ticket>`.
- `window.__ksbsaBack()` — close dialog → close sheet → pop stack → tab Home → `false` (shell exits).
- `sessionStorage.setItem('ksbsa-desk','1')` at boot; theme pinned via `data-theme` + `color-scheme`; `ksbsa:theme` posted to the shell; `ksbsa-scheme` event listened for System mode.
- `/desk/sw.js` — static cache (`/assets/`, `/desk/`), navigations network-first, skips `/api/` and `/coursematerial/`.

## Native shell (`ksbsa-admin-mobile/App.tsx`)

- WebView → `DESK_URL` (`EXPO_PUBLIC_DESK_URL` override, default `https://ksbsamaterials.vercel.app/desk/`), `scalesPageToFit`, `viewport width=393`.
- **Clean Android Chrome UA** (`userAgent` prop) — Google blocks OAuth inside WebViews advertising `; wv`. Auth stays in the WebView (no native deck, no Custom Tab) because the cookie must land in the WebView's jar.
- `onShouldStartLoadWithRequest`: allow `ksbsamaterials.vercel.app`, `ksbsa-resource-portal.garailabs.workers.dev`, `*.google.com`, `*.gstatic.com`, `*.googleusercontent.com`, `about:/blob:/data:`; `mailto:/tel:` via `Linking`; other http via `WebBrowser.openBrowserAsync` (WhatsApp, quiz portal).
- Boot script: `__ksbsaShell.scheme`, `--safe-top/--safe-bottom` in design px (`inset × 393 / windowWidth`), `navigator.share` shim → RN `Share`.
- `ksbsa:theme` → `StatusBar` style + root bg (`#FDFDFC` / `#0E1014`); `ksbsa-scheme` injected on device scheme change.
- Hardware back → inject `__ksbsaBack()`; on `ksbsa:back-root`: `exitApp()` if on `/desk`, else `goBack()` (OAuth hop).
- Deps slimmed to `expo`, `expo-status-bar`, `expo-web-browser`, `react-native-webview`, `react-native-safe-area-context`; `expo-font`/fonts removed.
- CI: `android.yml` → release **v1.1.0** / `ksbsa-admin-android-v1.1.0.apk` (Gradle plugin mirror init copied from the consumer workflow: `~/.gradle/init.d/plugin-mirror.gradle` with `beforeSettings`); no npm cache; old admin releases/tags/caches deleted.

## Pitfalls learned

- **Local upload test fails with "Upload ticket expired or invalid":** local `wrangler dev` signs tickets with the dev secret but returns `uploadUrl` pointing at the live worker (`WORKER_UPLOAD_ORIGIN`). Production is fine (same worker signs + verifies). Don't chase it locally.
- The user's own dev servers may already occupy 5173 (portal) and 8787 (wrangler); use another port (`--port 5188 --strictPort`) and `PORTAL_API_TARGET=https://ksbsamaterials.vercel.app` to test the desk against live.
- Vercel serves static files before rewrites, but the catch-all SPA rewrite still needs `desk/` excluded explicitly.
- The prototype's `index.html` referenced `../../shared/tokens.css` + `./app.css`; the desk concatenates both into `desk/desk.css` (fonts → `/desk/fonts/`, brand → `/desk/brand/`) because Vercel only serves the portal's `dist/`.

## Contacts

WhatsApp **0509343214** (`https://wa.me/233509343214`) · **garailabs@gmail.com** — desk sign-in legal line and Account → About.
