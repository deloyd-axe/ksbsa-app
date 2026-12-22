# KSBSA App — consumer

The student-facing KSBSA Resource Portal app.

- `web/` — the React + Vite web app (also the live gate used by the native app's Google sign-in bridge). Deployed to GitHub Pages at `https://deloyd-axe.github.io/ksbsa-app/`.
- `native/` — the Expo Router React Native app for Android and iOS. Android release APKs are built by GitHub Actions and attached to GitHub Releases.

## Development

```bash
cd web && npm install && npm run dev        # http://127.0.0.1:5174
cd native && npm install && npm start      # Expo dev server
```

API endpoints: `https://ksbsamaterials.vercel.app` (`/api/courses`, `/api/resources`, `/api/courses/:slug`, `/api/lecturers/:id`).

## Builds

- Web: push to `main` → `.github/workflows/web.yml` deploys `web/` to GitHub Pages (`VITE_BASE=/ksbsa-app/`, repo variable `VITE_GOOGLE_CLIENT_ID`).
- Android: push to `main` (touching `native/`) → `.github/workflows/android.yml` prebuilds and builds the release APK, publishing it to a GitHub Release (`android-v<run>`).
- iOS: `.github/workflows/ios.yml` (manual dispatch) builds an unsigned simulator `.app` zip on a macOS runner — signing/App Store release needs an Apple Developer account later.

## Google sign-in

The web app uses Google Identity Services (OAuth token client, `VITE_GOOGLE_CLIENT_ID`). The origin must be listed under Authorized JavaScript origins in the Google Cloud OAuth client: `http://127.0.0.1:5174` (dev) and `https://deloyd-axe.github.io` (live).

The native app signs in through the live web gate: it opens `https://deloyd-axe.github.io/ksbsa-app/sign-in?native=1` in an auth browser session and receives the session back on the `ksbsa://auth` deep link (scheme `ksbsa`), so no native OAuth client IDs are needed.
