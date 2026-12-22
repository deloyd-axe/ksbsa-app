# Download folder setting (web picker + native bridge)

Use when a mobile-first app should let the user choose where downloads land. One module (`src/lib/downloadFolder.ts`) owns capability detection, the picker, the write and the fallback; the inline Settings section on the Profile page has a single **Download folder** row.

## Web (Chromium desktop)

- Capability check: `typeof window.showDirectoryPicker === 'function'` — Chrome / Edge desktop (and some Chromium Android) only. Safari, Firefox and iOS Safari lack it: hide the Choose button and show a one-line truthful platform note (Android Chrome → Downloads; iOS Safari → Files → Downloads; other desktop browsers → use Chrome or Edge).
- `pickDownloadFolder()` → `showDirectoryPicker({ mode: 'readwrite', id: 'downloads' })`; store the `FileSystemDirectoryHandle` in IndexedDB (db `ksbsa-mobile`, store `handles`, key `download-folder`) and the folder name in `localStorage` for the UI. The handle is for writes; the name is only display.
- `ensureWritableFolder()` must be called at the very start of the click handler, before any `await fetch`, so `requestPermission({ mode: 'readwrite' })` runs inside the user gesture. Treat a handle that has no `queryPermission` method as granted.
- `writeBlobToFolder(folder, name, blob)` → `getFileHandle(name, { create: true })` → `createWritable()` → `write(blob)` → `close()`; return `false` on any failure.
- Single downloads and ZIP archives both resolve the folder first, write the blob, and return an outcome (`{ savedToFolder }`) so the toast can say `Saved to <folder>` vs `Download started`. Any failure (denied permission, deleted folder, unsupported API) silently falls back to the normal `<a download>` flow.
- Settings row: `Choose` / `Change` button, `Use browser default` link once a folder is set, folder name or `Browser default` / `Device downloads` as the value, and an error line for a failed pick.

## Native shells (Capacitor or similar)

Native shells hook in through a bridge object set in `main.tsx` only when running natively (`Capacitor.isNativePlatform()`):

```ts
window.KSBSAStorage = {
  pickDownloadFolder: async () => ({ name: 'KSBSA Materials' }) /* or null when cancelled */,
  saveFile: async ({ name, mimeType, base64 }) => { /* write into the saved folder */ },
  clearDownloadFolder: async () => {},
};
```

The `downloadFolder` module switches the UI and the write path on as soon as `getNativeBridge()` finds this object.

- **Android (Storage Access Framework):** `Intent.ACTION_OPEN_DOCUMENT_TREE` + `registerForActivityResult`; call `contentResolver.takePersistableUriPermission(uri, READ | WRITE)` and persist the tree URI string in SharedPreferences. Writing: `DocumentsContract.buildDocumentUriUsingTree(...)`, `DocumentsContract.createDocument(resolver, parent, mimeType, displayName)`, `resolver.openOutputStream(docUri).write(bytes)`. SAF needs no storage permissions in the manifest.
- **iOS (`UIDocumentPickerViewController`):** `UIDocumentPickerViewController(forOpeningContentTypes: [.folder], asCopy: false)`; on pick, store a security-scoped bookmark (`url.bookmarkData(options: .minimalBookmark, includingResourceValuesForKeys: nil, relativeTo: nil)`) in UserDefaults. Before a write, resolve the bookmark, call `url.startAccessingSecurityScopedResource()`, write with `Data.write(to:options:)`, then stop accessing. No special Info.plist key is required for the Files picker.
- Base64 across the bridge is fine for single course files; note in the project docs that very large ZIPs need a streaming or URL-based native method later.
- Put the full Capacitor + plugin setup in the project's `mobile/docs/download-folder.md` so the next session does not re-derive it.

## Testing in the browser harness

- A fake `showDirectoryPicker` whose handle has methods fails when stored in IndexedDB (`DataCloneError` — functions are not clonable). Use a clonable `{ name: 'Picked Folder' }` object to verify the pick / show / reset UI, and mock `window.KSBSAStorage` to exercise the real save path (record the `saveFile` calls).
- Base64-encoding an ~8 MB blob takes several seconds — wait longer than a 4 s sleep before asserting the bridge recorded the save.
- To simulate an unsupported mobile browser, override the user agent and remove `showDirectoryPicker` via `cdp('Page.addScriptToEvaluateOnNewDocument', source='try { delete window.showDirectoryPicker; } catch (e) {}')`, then reload; the script persists for the whole session, so run that check last or in a fresh named session.
