# Downloads, Accounts and Inline Settings

## 1. Auth & account store (`src/lib/auth.ts`, `src/lib/authContext.tsx`, `src/lib/profile.ts`)

The mobile app is **gated**: a Google account is compulsory before any screen. The **website stays open without an account** — never gate the web portal; this gate is mobile-only.

- **Provider — Google Identity Services (ID-token JS client).** `VITE_GOOGLE_CLIENT_ID` is read from `.env.local` (`.env.example` lists it). The client **secret** must never appear in the app: `VITE_*` values are public in the bundle, and the secret belongs to a server-side code exchange (not needed for this flow). The Google Cloud project's OAuth client must list the app origin under **Authorized JavaScript origins** (`http://127.0.0.1:5174` in dev) — without it the popup refuses with an origin error.
- **Script & button (`src/lib/auth.ts`, `pages/SignInPage.tsx`):** `loadGoogleIdentity()` injects `https://accounts.google.com/gsi/client` once (module-level promise, retries on failure via a `Retry` text button). `SignInPage` calls `google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback, auto_select: false, ux_mode: 'popup', cancel_on_tap_outside: true, context: 'signin' })` then `renderButton(el, { type: 'standard', theme: resolvedDark ? 'filled_black' : 'outline', size: 'large', text: 'continue_with', shape: 'pill', logo_alignment: 'left', width })` where `width = clamp(200, host.clientWidth, 360)` measured with a `ResizeObserver` and `resolvedDark` follows `useTheme()` + `prefers-color-scheme` (re-renders on theme change). The callback receives `response.credential` (JWT).
- **Token flow:** the blue `auth-google-btn` calls `handleGoogle` → `loadGoogleIdentity()` → `initTokenClient({ client_id, scope: 'openid email profile', ux_mode: 'popup', callback, error_callback })` → `requestAccessToken({ prompt: 'select_account' })`. Callback → `fetchGoogleIdentity(access_token)` (GET `https://openidconnect.googleapis.com/v1/userinfo` with Bearer token; require `email_verified === true`, non-empty `email` + `sub`; lowercased email; name falls back to email local part) → `signInWithIdentity(identity)`. `error_callback`: `popup_closed` is silent; `popup_failed_to_open` → `Google sign-in popup was blocked. Allow popups and try again.`; anything else → `Google sign-in did not start. Try again.` Other errors: `Google sign-in is not configured.`, `Could not read your Google profile. Try again.`, `That Google account has no verified email address.`, `Could not reach Google. Check your connection.`, `Google did not return a sign-in. Try again.`, script failures `Google sign-in could not be loaded. Check your connection.` / `Google sign-in failed to start. Try again.`
- **Session (`StoredSession`)** — `{ sub, email, name, picture?, emailVerified, signedInAt }` in `ksbsa-mobile:session`. The ID token itself is not persisted; the session is the device's accepted Google identity until sign out. `signOut()` calls `google.accounts.id.disableAutoSelect()` after clearing storage. A `storage` listener in `AuthProvider` keeps tabs in sync. Do not auto-select (`auto_select: false`) — never silently sign a user into a Google account.
- **Profile (`UserProfile`)** — `{ sub, fullName, email, level, indexNumber, photo?, googlePhoto? }` in `ksbsa-mobile:profile`. Only valid when its `sub` matches the session. `photo` = uploaded 256×256 JPEG data URL (wins); `googlePhoto` = Google picture URL fallback (`referrerPolicy="no-referrer"`); neither → `initialsFor(fullName)`.
- **Compulsory gate (`components/RequireAuth.tsx`, `App.tsx`):** `/sign-in` is the only public route; every other route sits inside `<Route element={<RequireAuth />}>`:
  1. no session → `<Navigate to="/sign-in" replace state={{ from: pathname + search }} />`; `SignInPage` returns to `from` (or `/`) once a session exists;
  2. session but no profile (brand-new Google account) → renders `CompleteSignup` in place (deep link preserved);
  3. otherwise `<Outlet />` — the app.
- **Sign-in page (`pages/SignInPage.tsx`) — top half (`components/AuthStage.tsx`):** flat `#004AAD` stage (the portrait poster ground) holding a three-slide deck (`.auth-slides` / `.auth-slide[data-active]`, 460ms fade+rise, auto-advance 4800 ms, paused for reduced motion, tappable dots at bottom 40px). Copy offsets: slide 1 `safe-top + 36px`, slides 2 & 3 `safe-top + 108px` (title top aligns with the disc top edge at 172 in the framed view). Slides 2 & 3 carry the white KSBSA horizontal logo top-left (`left: 24px; top: safe-top + 14px; height: 22px`):
  1. portrait slide — wordmark `KSBSA PRESIDENT` / `HOPEFUL '27` (uppercase display 900 `clamp(25px,7vw,30px)` lh 1.02, absolute top offset) + `/images/vp-portrait.png` bottom-centred `height: 70%`; nothing else;
  2. student slide — title `All your course material in one place!` (flowing, `text-wrap: balance`) running edge to edge with the cut-out `/images/auth-student.webp` (`height: 72.5%`, `right: -104px`, bleeding off the right edge, `z-index` above the title) layered on top of it so the first line tucks behind her; bright-light decor: `.auth-burst` ray burst (glow .32, rays .3, 420px at `right:-104; top:6`) behind the 300px tone disc (`right:-80; top:172`), two 4-point `.auth-spark` stars;
  3. archive slide — right-aligned `Every past / question` + sub `sorted by course / and semester`, tilted white print card with `/images/auth-papers.webp` (bottom-left), `SEM 1 / SEM 2` white seal on the print corner, second tilted print `.auth-print--sheet` with `/images/auth-sheet.webp` (answer-sheet still-life, mid-left), bottom-left tone disc, bottom-right white ring arcs, sparks `--d`/`--e`.
  No eyebrow rows, no sticker on slide 2. Title: display 900 uppercase `clamp(27px,7.6vw,32px)`. Decor: tone disc `#0b3e8c`; white shapes use ink `#15171c`.
- **Token flow:** the blue `auth-google-btn` calls `handleGoogle` → `loadGoogleIdentity()` → `initTokenClient({ client_id, scope: 'openid email profile', ux_mode: 'popup', callback, error_callback })` → `requestAccessToken({ prompt: 'select_account' })`. Callback → `fetchGoogleIdentity(access_token)` (GET `https://openidconnect.googleapis.com/v1/userinfo` with Bearer token; require `email_verified === true`, non-empty `email` + `sub`; lowercased email; name falls back to email local part) → `signInWithIdentity(identity)`. `error_callback`: `popup_closed` is silent; `popup_failed_to_open` → `Google sign-in popup was blocked. Allow popups and try again.`; anything else → `Google sign-in did not start. Try again.` Other errors: `Google sign-in is not configured.`, `Could not read your Google profile. Try again.`, `That Google account has no verified email address.`, `Could not reach Google. Check your connection.`, `Google did not return a sign-in. Try again.`, script failures `Google sign-in could not be loaded. Check your connection.` / `Google sign-in failed to start. Try again.`
- **Session (`StoredSession`)** — `{ sub, email, name, picture?, emailVerified, signedInAt }` in `ksbsa-mobile:session`. The ID token itself is not persisted; the session is the device's accepted Google identity until sign out. `signOut()` calls `google.accounts.id.disableAutoSelect()` after clearing storage. A `storage` listener in `AuthProvider` keeps tabs in sync. Do not auto-select (`auto_select: false`) — never silently sign a user into a Google account.
- **Profile (`UserProfile`)** — `{ sub, fullName, email, level, indexNumber, photo?, googlePhoto? }` in `ksbsa-mobile:profile`. Only valid when its `sub` matches the session. `photo` = uploaded 256×256 JPEG data URL (wins); `googlePhoto` = Google picture URL fallback (`referrerPolicy="no-referrer"`); neither → `initialsFor(fullName)`.
- **Compulsory gate (`components/RequireAuth.tsx`, `App.tsx`):** `/sign-in` is the only public route; every other route sits inside `<Route element={<RequireAuth />}>`:
  1. no session → `<Navigate to="/sign-in" replace state={{ from: pathname + search }} />`; `SignInPage` returns to `from` (or `/`) once a session exists;
  2. session but no profile (brand-new Google account) → renders `CompleteSignup` in place (deep link preserved);
  3. otherwise `<Outlet />` — the app.
- **Sign-in page (`pages/SignInPage.tsx`) — top half (`components/AuthStage.tsx`):** flat `#004AAD` stage (the portrait poster ground) holding a three-slide deck (`.auth-slides` / `.auth-slide[data-active]`, 460ms fade+rise, auto-advance 4800 ms, paused for reduced motion, tappable dots at bottom 40px). Copy offsets: slide 1 `safe-top + 36px`, slides 2 & 3 `safe-top + 108px` (title top aligns with the disc top edge at 172 in the framed view). Slides 2 & 3 carry the white KSBSA horizontal logo top-left (`left: 24px; top: safe-top + 14px; height: 22px`):
  1. portrait slide — wordmark `KSBSA PRESIDENT` / `HOPEFUL '27` (uppercase display 900 `clamp(25px,7vw,30px)` lh 1.02, absolute top offset) + `/images/vp-portrait.png` bottom-centred `height: 70%`; nothing else;
  2. student slide — eyebrow `The library 02`, title `Access all your / course materials / and take quizzes`, deep tone disc, cut-out `/images/auth-student.webp` bottom-right (`height: 50%`), white sticker `● Slides · Handouts · Outlines` (rotate −4°);
  3. archive slide — right-aligned eyebrow `The archive 03`, title `Every past / question` + sub `sorted by course / and semester`, tilted white print card with `/images/auth-papers.webp` (bottom-left), `SEM 1 / SEM 2` white seal on the print corner, bottom-left tone disc + bottom-right white ring arcs.
  Title: display 900 uppercase `clamp(27px,7.6vw,32px)`. Decor: tone disc `#0b3e8c`; white sticker/seal use ink `#15171c`.
- **Sign-in page panel (bottom half):** surface sheet, `margin-top: -24px`, 32px top corners, `24px` padding: `Welcome` badge pill (`--field`, `--ink-2`, 12/650, 5px 11px) → display heading 26/750 `Sign up to KSBSA` (default) ⇄ `Sign in to KSBSA` → `.auth-actions` (16px top): 50px blue pill `.auth-google-btn` (white 22px G circle `.auth-google-g` + 14px mark; `Sign up with Google` ⇄ `Sign in with Google`; busy `Signing up…` / `Signing in…`), inline `.auth-error` → switch line `Already have an account? Sign in` ⇄ `New to KSBSA? Sign up` (14/500 muted + blue 700 `.auth-switch-btn`; only swaps copy) → alt row `Need help?` + flat blue text link `Contact` (no icon; mailto, hairline top border). No sub line, no `or`, no website link, no legal line. Title `Sign in — KSBSA`.
- **Account model:** a Google `sub` is the account. `ksbsa-mobile:profiles` maps `sub → UserProfile` (fullName, email, level, indexNumber, photo, googlePhoto); `ksbsa-mobile:profile` mirrors the active one. `signOut()` clears the session only (`ksbsa-mobile:session`), never the profile — signing back in with the same account lands straight in the app (no onboarding). `RequireAuth`: no session → `/sign-in`; session with no profile for that `sub` → `CompleteSignup`; else the app. A second Google account on the device gets its own onboarding and its own slot; the first account's profile is untouched.
- **Onboarding (`pages/CompleteSignup.tsx`):** `AuthStage variant="compact"` — flat-blue stage, centred `Welcome` pill + `ONE LAST STEP` display 900 title over a light burst + spark. Panel: identity line (28px Google avatar or initials + email), `Full name` field (prefilled from Google, editable; min 2 chars, error `Enter your name.`), `Level` segmented (`LEVELS`, default `level-100`), `Reference number (optional)` (5–15 letters/digits, uppercased, error `Use 5–15 letters or digits, or leave blank.`), primary `Create account` → `completeSignup({ fullName, level, indexNumber })`, toast `Account created`; text button `Use another Google account` → `signOut()`. Title `Create account — KSBSA`.
- **Returning account** (same `sub` on the device) skips signup straight into the app. **Legacy migration:** an old pre-auth profile (no `sub`) with the same email is adopted once on first Google sign-in (level, reference, uploaded photo); the old `ksbsa-mobile:signed-out` flag is cleaned up.
- **Edit profile (`AccountSheet.tsx`, edit-only):** identity is read-only — `sheet-card divide-line` rows `Full name` / `Email` with the note `From your Google account.` Then `Level` segmented, `Reference number (optional)` input, `Remove photo` (only when `profile.photo`), note `Saved on this device.`; footer `Cancel` / `Save changes` → `updateProfile({ level, indexNumber })` (merges into the stored profile so the photo survives), toast `Profile updated`.
- **Sign out:** confirm `Sheet` `Sign out?` — `Sign in again with Google to get back in. Your profile and quiz results stay on this device.` → `signOut()` clears `ksbsa-mobile:session` only (profile + `ksbsa-mobile:profiles` stay), toasts `Signed out`; the gate redirects to `/sign-in`.
- **Prefill:** `QuizPage` initialises check-in `fullName` and `indexNumber` from `readProfile()` — behind the gate a profile is always present.
- **Native builds later:** GIS popup/ID-token is the browser / WebView flow. A real app shell (Capacitor / Expo) needs a redirect / custom-scheme OAuth client (its own redirect URI, usually with a small server holding the client secret). Swap only the provider functions in `src/lib/auth.ts`; the gate, stores and profile shape stay.

## 2. Avatar upload (`src/lib/avatar.ts` + `ProfilePage.tsx`)

- The identity tile avatar is a `<button aria-label="Change profile photo">`; a 28px camera badge sits bottom-right (`bg-surface`, hairline border, ink `Camera` icon at `ICON_SIZE`). Tapping opens a hidden `<input type="file" accept="image/*">` (reset `event.target.value = ''` after each pick so the same file can be re-chosen).
- `makeAvatarDataUrl(file)`:
  - rejects `!file.type.startsWith('image/')` → "Choose an image file." and files > 20 MB → "That image is too large.";
  - loads via object URL + `Image`, revokes the URL;
  - draws into a 256×256 canvas, **fills white first** (flattens transparency for JPEG), centre-crops with `scale = Math.max(256 / naturalWidth, 256 / naturalHeight)`, `drawImage` at negative offsets;
  - returns `canvas.toDataURL('image/jpeg', 0.86)` (~5–15 KB — safe for localStorage).
- `handlePhotoFile` calls `updateProfile({ photo })`, toasts `Profile photo updated`. Errors toast the message with `'error'` tone.
- **Photo survives profile edits:** `AccountSheet.onSaved` sends only `{ level, indexNumber }`, and `updateProfile` merges them into the stored profile so `photo` (and `googlePhoto`) stay.
- `Remove photo` appears in the edit sheet only when `profile.photo` exists; it calls `updateProfile({ photo: null })` (falls back to the Google photo, or initials), closes the sheet and toasts `Photo removed`.
- The avatar renders `profile.photo ?? profile.googlePhoto` as `<img src=… className="h-full w-full object-cover" referrerPolicy="no-referrer">` inside the 80px circle (initials otherwise); the Profile tab in the tab bar is the only account entry point (no header avatar button).
- Testing upload without an OS dialog (browser harness):
  ```js
  const c = document.createElement('canvas'); c.width = 400; c.height = 300;
  const g = c.getContext('2d'); g.fillStyle = '#2f6fe0'; g.fillRect(0, 0, 400, 300);
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  const dt = new DataTransfer(); dt.items.add(new File([blob], 'me.png', { type: 'image/png' }));
  const input = document.querySelector('input[type=file]');
  input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true }));
  // then assert localStorage['ksbsa-mobile:profile'].photo starts with data:image/jpeg;base64, and the avatar <img> exists
  ```

## 3. Inline Settings (`src/components/ProfileSettings.tsx`)

Rendered inside the Profile page (signed-in only — the auth gate means there is no signed-out Profile view) — **there is no separate settings route or screen**; `/profile/settings` redirects to `/profile`.

- `section-title "Settings"` then one `.sheet-card.divide-line`:
  1. **Appearance** — 15px/600 label + `.segmented` with four items (System / Light / Dark A / Dark B; System = our own Light/Dark A, Dark B = admin palette) using `useTheme()` (`mode`, `setMode`). Selected item = blue-tint state.
  2. **Download folder** — `.course-row`: label + meta (`folderName` or `Browser default` when a picker exists, else `Device downloads`) + `Choose`/`Change` `.btn.btn-secondary.btn-sm` when `canChooseFolder()`.
- Below the panel: underlined `Use browser default` link when a folder is set; hint line:
  - folder set → "Files and ZIP archives are saved to this folder."
  - picker available, none → "Files and ZIP archives go to your browser downloads unless you choose a folder."
  - no picker → platform note: Android "Chrome on Android saves downloads to your Downloads folder."; iOS "Safari on iPhone and iPad saves downloads to Files → Downloads."; desktop "This browser saves downloads to its Downloads folder. Use Chrome or Edge to pick a folder."
- Error line (`--danger`) when the picker throws.

## 4. Download folder (`src/lib/downloadFolder.ts`)

| Capability | Detection | Behaviour |
| --- | --- | --- |
| Web picker | `typeof window.showDirectoryPicker === 'function'` | `pickDownloadFolder()` opens `showDirectoryPicker({ id: 'ksbsa-downloads', mode: 'readwrite' })`, stores the `FileSystemDirectoryHandle` in IndexedDB (`ksbsa-mobile` → store `handles`, key `download-folder`) and the name in `localStorage['ksbsa-mobile:download-folder']`. |
| Native bridge | `window.KSBSAStorage` with `pickDownloadFolder` + `saveFile` functions | Routes picker/save through the bridge; name stored in the same localStorage key. |
| Neither (mobile browsers, Firefox, Safari) | — | No button; row shows `Device downloads` and the platform note. Files use the normal `<a download>` flow. |

API:
- `canChooseFolder()` → bridge or web picker present.
- `supportsFolderPicker()` → web picker only.
- `detectPlatform()` → `'android' | 'ios' | 'desktop'` (UA + iPadOS touch check).
- `getSavedFolderName()` → saved name or `null`.
- `pickDownloadFolder()` → `{ name } | null` (null on cancel; AbortError swallowed).
- `clearDownloadFolder()` → removes name, IDB handle and calls the bridge's optional `clearDownloadFolder()`.
- `ensureWritableFolder(): Promise<ReadyFolder | null>` → call **at the start of the click handler** (before long work) so permission prompts stay in the user gesture; for web it reads the handle, `queryPermission({ mode: 'readwrite' })`, `requestPermission` if `'prompt'`, returns `{ kind: 'web', name, handle }` only when granted. Handles missing `queryPermission` are treated as granted (helps test doubles).
- `writeBlobToFolder(folder, blob, filename): Promise<boolean>` → web: `getFileHandle(create: true)` → `createWritable()` → `write` → `close`; native: base64-encodes via `FileReader` and calls `saveFile({ name, mimeType, base64 })`. Returns `false` on any error so callers fall back.

Integration:
- `download.ts` `downloadFile(url, filename): Promise<DownloadOutcome>` (`{ method: 'folder' | 'browser', folderName? }`): if `ensureWritableFolder()` returns a folder, `fetch(url)` → `blob()` → write; on success return `{ method: 'folder', folderName }`. Otherwise (or on failure) anchor-click `<a href download>` and return `{ method: 'browser' }`.
- `bulkDownload.ts` `downloadResourcesAsZip(items, zipName, onProgress)`: resolves the folder before fetching, builds the ZIP with `fflate.zipSync` STORE, writes to the folder if possible, else object-URL anchor download; returns `{ failedCount, savedToFolder }` and sets the final progress title to `Saved to <folder>` or `Download ready`.
- Call sites (`FileSheet`, `LibraryPage`, `PastQuestionsPage`, `CoursePage`, `SearchPage`): `await downloadFile(...)`; toast `Saved to ${folderName}` when `method === 'folder'` else `Download started`. Bulk toasts: `Saved to <folder>` / `File ready` / `N files zipped`.

Native bridge contract:
```ts
window.KSBSAStorage = {
  pickDownloadFolder: async () => ({ name: 'KSBSA Materials' }) /* null if cancelled */,
  saveFile: async ({ name, mimeType, base64 }) => { /* write into saved folder */ },
  clearDownloadFolder: async () => { /* optional */ },
};
```
Android (Capacitor + Storage Access Framework, `ACTION_OPEN_DOCUMENT_TREE`, `takePersistableUriPermission`, `DocumentsContract.createDocument`) and iOS (Capacitor + `UIDocumentPickerViewController(forOpeningContentTypes: [.folder], asCopy: false)`, security-scoped bookmark, atomic write) implementation steps live in `../../../../docs/download-folder.md` and in `download-folder.md` in this references folder.

Testing the folder path without native code (harness):
```js
window.__saved = [];
window.KSBSAStorage = {
  pickDownloadFolder: async () => ({ name: 'KSBSA Materials' }),
  saveFile: async ({ name, mimeType, base64 }) => { window.__saved.push([name, mimeType, base64.length]); },
  clearDownloadFolder: async () => {},
};
// reload settings/profile → click Choose → localStorage['ksbsa-mobile:download-folder'] === 'KSBSA Materials'
// open Library → click first .file-dl → wait ~10s for the fetch + base64 → window.__saved has the filename
```
For the web-picker branch itself, stub `window.showDirectoryPicker = async () => ({ name: 'Picked Folder' })` (plain clonable object) and click Choose → name appears in UI; click `Use browser default` → cleared.
