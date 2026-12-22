import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';

/**
 * Native side of `window.KSBSAStorage` / `navigator.share` (see
 * web/src/lib/downloadFolder.ts for the contract the web app expects).
 * The WebView shell exposes `window.KSBSAStorage` and forwards each call here;
 * Android uses the Storage Access Framework so the student picks any folder
 * once and files/ZIPs are written straight into it.
 */

const DIR_URI_KEY = 'ksbsa-mobile:download-folder-uri';

/** `content://…/tree/primary%3ADownload%2FKSBSA` → `KSBSA`. */
function folderNameFromUri(uri: string): string {
  try {
    const tail = decodeURIComponent(uri.split('/').pop() || '');
    const afterColon = tail.includes(':') ? tail.split(':').pop() || tail : tail;
    const last = afterColon.split('/').filter(Boolean).pop();
    return last || 'Downloads';
  } catch {
    return 'Downloads';
  }
}

function safeFilename(name: string): string {
  const cleaned = name.replace(/[\\/:*?"<>|]/g, '_').trim();
  return cleaned || 'file';
}

export async function handleBridgeCall(method: string, args: Record<string, unknown> = {}): Promise<unknown> {
  switch (method) {
    case 'pickDownloadFolder': {
      const result = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
      if (!result.granted || !result.directoryUri) return null;
      await AsyncStorage.setItem(DIR_URI_KEY, result.directoryUri).catch(() => {});
      return { name: folderNameFromUri(result.directoryUri) };
    }

    case 'clearDownloadFolder': {
      await AsyncStorage.removeItem(DIR_URI_KEY).catch(() => {});
      return true;
    }

    case 'saveFile': {
      const uri = await AsyncStorage.getItem(DIR_URI_KEY);
      if (!uri) throw new Error('No download folder selected.');
      const name = safeFilename(String(args.name || 'file'));
      const mimeType = String(args.mimeType || 'application/octet-stream');
      const base64 = String(args.base64 || '');
      const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(uri, name, mimeType);
      await FileSystem.writeAsStringAsync(fileUri, base64, { encoding: FileSystem.EncodingType.Base64 });
      return true;
    }

    case 'shareFile': {
      const cache = FileSystem.cacheDirectory;
      if (!cache) throw new Error('Storage unavailable.');
      const name = safeFilename(String(args.name || 'file'));
      const mimeType = String(args.mimeType || 'application/octet-stream');
      const base64 = String(args.base64 || '');
      const fileUri = `${cache}${name}`;
      await FileSystem.writeAsStringAsync(fileUri, base64, { encoding: FileSystem.EncodingType.Base64 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, { mimeType, dialogTitle: name });
      }
      return true;
    }

    case 'share': {
      const title = typeof args.title === 'string' ? args.title : undefined;
      const text = typeof args.text === 'string' ? args.text : '';
      const url = typeof args.url === 'string' ? args.url : '';
      await Share.share({ title, message: [text, url].filter(Boolean).join('\n') });
      return true;
    }

    default:
      throw new Error(`Unsupported bridge method: ${method}`);
  }
}

export const isAndroid = Platform.OS === 'android';
