# Download folder setting — web, Android and iOS

The Settings screen (`/profile/settings`) has a **Download folder** row. When a folder is chosen, single-file downloads and bulk ZIP archives are written into it instead of the browser's default Downloads folder.

## How it works in the app

`src/lib/downloadFolder.ts` is the single source of truth:

| Capability | Detection | Behaviour |
| --- | --- | --- |
| Web directory picker | `typeof window.showDirectoryPicker === 'function'` | Opens the Chromium File System Access picker, stores the `FileSystemDirectoryHandle` in IndexedDB (`ksbsa-mobile` → `handles` → `download-folder`) and the folder name in `localStorage` (`ksbsa-mobile:download-folder`). |
| Native bridge | `window.KSBSAStorage` (see below) | Routes the picker and writes through the bridge. |
| Neither (mobile browsers) | — | No Choose button; the row shows "Device downloads" and a one-line platform note. Files use the normal `<a download>` flow: Android Chrome → `Downloads/`; iOS Safari → Files → Downloads. |

`downloadFile()` and `downloadResourcesAsZip()` call `ensureWritableFolder()` at the start of the click handler (so any permission prompt stays inside the user gesture), then write the blob with `writeBlobToFolder()`. If the permission is denied, the folder was deleted, or the write fails, they silently fall back to the normal browser download.

Web support today: Chrome / Edge on desktop (and Chromium-based Android browsers that expose the API). Safari and Firefox do not expose `showDirectoryPicker`, so the in-app note explains where files go on those platforms.

## Native bridge contract

A Capacitor (or other native) shell can enable folder picking on Android and iOS by exposing this object before the app boots (`main.tsx`):

```ts
// Only when running inside the native shell, e.g. Capacitor.isNativePlatform()
window.KSBSAStorage = {
  pickDownloadFolder: async () => ({ name: 'KSBSA Materials' }) /* null if cancelled */,
  saveFile: async ({ name, mimeType, base64 }) => { /* write to the saved folder */ },
  clearDownloadFolder: async () => { /* forget the saved folder */ }, // optional
};
```

The UI reads `getNativeBridge()` and switches the Choose / Change / Use browser default controls on automatically.

## Android (Capacitor + Storage Access Framework)

1. Add the native shell in `mobile/`:
   ```bash
   npm i @capacitor/core @capacitor/android
   npm i -D @capacitor/cli
   npx cap init "KSBSA" com.ksbsa.portal --web-dir dist
   npm run build && npx cap add android
   ```
2. Create a small plugin in `android/app/src/main/java/.../KSBSAStoragePlugin.kt`:
   ```kotlin
   @CapacitorPlugin(name = "KSBSAStorage")
   class KSBSAStoragePlugin : Plugin() {
     private val prefs by lazy { context.getSharedPreferences("ksbsa", Context.MODE_PRIVATE) }
     private var pending: PluginCall? = null

     @ActivityCallback
     private var treePicker: ActivityResultLauncher<Intent>? = null

     override fun load() {
       treePicker = activity.registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
         val uri = result.data?.data
         val call = pending
         pending = null
         if (result.resultCode != Activity.RESULT_OK || uri == null) { call?.resolve(null); return@registerForActivityResult }
         // Keep write access across app restarts (SAF persistable permission).
         context.contentResolver.takePersistableUriPermission(
           uri, Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION
         )
         prefs.edit().putString("tree_uri", uri.toString()).apply()
         val name = DocumentFile.fromTreeUri(context, uri)?.name ?: "Downloads"
         call?.resolve(JSObject().put("name", name))
       }
     }

     @PluginMethod
     fun pickDownloadFolder(call: PluginCall) {
       pending = call
       val intent = Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).apply {
         addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION)
       }
       treePicker?.launch(intent)
     }

     @PluginMethod
     fun saveFile(call: PluginCall) {
       val saved = prefs.getString("tree_uri", null)
       if (saved == null) { call.reject("No folder chosen"); return }
       val treeUri = Uri.parse(saved)
       val parent = DocumentsContract.buildDocumentUriUsingTree(treeUri, DocumentsContract.getTreeDocumentId(treeUri))
       val mime = call.getString("mimeType") ?: "application/octet-stream"
       val name = call.getString("name") ?: "file"
       val document = DocumentsContract.createDocument(context.contentResolver, parent, mime, name)
       if (document == null) { call.reject("Could not create file"); return }
       context.contentResolver.openOutputStream(document)?.use { out ->
         out.write(Base64.decode(call.getString("base64") ?: "", Base64.DEFAULT))
       }
       call.resolve()
     }

     @PluginMethod
     fun clearDownloadFolder(call: PluginCall) {
       prefs.edit().remove("tree_uri").apply()
       call.resolve()
     }
   }
   ```
   Register it in `MainActivity.onCreate` with `registerPlugin(KSBSAStoragePlugin::class.java)`. SAF needs no `READ_EXTERNAL_STORAGE` / `MANAGE_EXTERNAL_STORAGE` permissions.
3. Shim the bridge in `src/main.tsx` (native only):
   ```ts
   const cap = (window as any).Capacitor;
   if (cap?.isNativePlatform?.()) {
     const plugin = cap.Plugins?.KSBSAStorage;
     if (plugin) {
       (window as any).KSBSAStorage = {
         pickDownloadFolder: () => plugin.pickDownloadFolder(),
         saveFile: (options: unknown) => plugin.saveFile(options),
         clearDownloadFolder: () => plugin.clearDownloadFolder?.(),
       };
     }
   }
   ```
4. Build: `npm run build && npx cap sync android && npx cap open android`.

## iOS (Capacitor + UIDocumentPickerViewController)

1. On macOS: `npm i @capacitor/core @capacitor/ios && npx cap add ios`.
2. Swift plugin (`ios/App/App/KSBSAStoragePlugin.swift`) using the Files folder picker:
   ```swift
   @objc(KSBSAStoragePlugin)
   public class KSBSAStoragePlugin: CAPPlugin, UIDocumentPickerDelegate {
     private var pending: CAPPluginCall?
     private let bookmarkKey = "ksbsa.downloadFolder"

     @objc func pickDownloadFolder(_ call: CAPPluginCall) {
       pending = call
       DispatchQueue.main.async {
         let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.folder], asCopy: false)
         picker.delegate = self
         picker.allowsMultipleSelection = false
         self.bridge?.viewController?.present(picker, animated: true)
       }
     }

     public func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
       guard let url = urls.first else { pending?.resolve(nil); return }
       let needsStop = url.startAccessingSecurityScopedResource()
       defer { if needsStop { url.stopAccessingSecurityScopedResource() } }
       do {
         let bookmark = try url.bookmarkData(options: .minimalBookmark, includingResourceValuesForKeys: nil, relativeTo: nil)
         UserDefaults.standard.set(bookmark, forKey: bookmarkKey)
         pending?.resolve(["name": url.lastPathComponent])
       } catch {
         pending?.reject("Could not store folder access", error.localizedDescription)
       }
       pending = nil
     }

     public func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
       pending?.resolve(nil); pending = nil
     }

     @objc func saveFile(_ call: CAPPluginCall) {
       guard let booking = UserDefaults.standard.data(forKey: bookmarkKey) else { call.reject("No folder chosen"); return }
       var stale = false
       do {
         let folder = try URL(resolvingBookmarkData: booking, options: [], relativeTo: nil, bookmarkDataIsStale: &stale)
         let started = folder.startAccessingSecurityScopedResource()
         defer { if started { folder.stopAccessingSecurityScopedResource() } }
         let name = call.getString("name") ?? "file"
         let data = Data(base64Encoded: call.getString("base64") ?? "") ?? Data()
         try data.write(to: folder.appendingPathComponent(name), options: .atomic)
         call.resolve()
       } catch {
         call.reject("Could not save file", error.localizedDescription)
       }
     }

     @objc func clearDownloadFolder(_ call: CAPPluginCall) {
       UserDefaults.standard.removeObject(forKey: bookmarkKey); call.resolve()
     }
   }
   ```
   Register it in `AppDelegate`/`Main.storyboard` with `CAPBridgeViewController` as for any Capacitor plugin. No special Info.plist key is required for the Files picker; the folder picker grants a security-scoped URL that the bookmark preserves across launches.
3. `npm run build && npx cap sync ios && npx cap open ios`, then run on a device/simulator.

## Notes

- The bridge carries files as base64 (`saveFile({ name, mimeType, base64 })`). That is fine for single course files; for very large ZIP archives a later iteration can add a streaming or URL-based native download method.
- Android SAF tree permissions and iOS security-scoped bookmarks both survive app restarts; if the user deletes or moves the chosen folder, writes fail and the app falls back to the browser download.
- The web implementation re-requests `readwrite` permission on the stored handle when needed, so a page reload after permission reset prompts again inside the next download click.

## WebView shell bridge (the shipped native app)

The Expo shell in `apps/consumer/native` injects this before the page boots:

- `window.KSBSAStorage = { pickDownloadFolder(), saveFile({name,mimeType,base64}), shareFile({...}), clearDownloadFolder() }`
  backed by `lib/nativeBridge.ts`:
  - `pickDownloadFolder` → Android SAF `StorageAccessFramework.requestDirectoryPermissionsAsync()`;
    the tree URI is kept in AsyncStorage (`ksbsa-mobile:download-folder-uri`) and the folder name
    (`KSBSA`, `Downloads`, …) goes back to the page (also saved in `ksbsa-mobile:download-folder`).
  - `saveFile` → `StorageAccessFramework.createFileAsync(uri, name, mimeType)` then
    `writeAsStringAsync(fileUri, base64, { encoding: Base64 })`.
  - `shareFile` → writes the blob to the cache dir and opens the OS share sheet (`expo-sharing`);
    used by the ZIP fallback when no folder is chosen (a blob anchor cannot download in a WebView).
  - `clearDownloadFolder` → forgets the URI (the page clears the name).
- `navigator.share` is defined over the same bridge (RN `Share.share`) so the FileSheet Share button appears.

Without a chosen folder: single files use the normal anchor → `react-native-webview`'s Android
DownloadListener → `DownloadManager` into the device Downloads folder; the UI label reads
"Device downloads" and the hint says "Choose a folder to keep your files and ZIP archives together."

The page never needs to know whether the picker is the browser's File System Access API or SAF.


## First-download flow + progress (2.8.0)

- `downloadFile()` on the native shell asks for a folder on the first download (`pickDownloadFolder`),
  writes there in later downloads, dedupes in-flight URLs (repeat taps join the same download) and
  streams the response for progress (`Content-Length` is CORS-exposed by the API).
- `src/components/DownloadManager.tsx` (`DownloadProvider`, `useDownloads()`, `DownloadTray`) owns the UI:
  tray above the tab bar on tab pages, progress bar/indeterminate, “Saved to …” confirmation, error card;
  `FileRow` shows a ring spinner / check / error in the download button; `FileSheet` shows live %.
- Bulk ZIP asks for a folder once on native too; if dismissed it falls back to `shareBlobNatively`.
