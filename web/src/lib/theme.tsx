import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { NATIVE_SCHEME_EVENT, nativeSystemScheme, notifyNative, type ShellScheme } from './nativeShell';

export type ThemeMode = 'system' | 'light' | 'dark' | 'dark-b';

const STORAGE_KEY = 'ksbsa-mobile:theme';

function isThemeMode(value: string | null): value is ThemeMode {
  return value === 'system' || value === 'light' || value === 'dark' || value === 'dark-b';
}

function readInitialMode(): ThemeMode {
  const param = new URLSearchParams(window.location.search).get('theme');
  if (isThemeMode(param)) return param;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isThemeMode(stored)) return stored;
  } catch {
    // Storage unavailable — follow the system setting.
  }
  return 'system';
}

/**
 * The real device scheme. Inside the native shell the shell owns this value
 * (its WebView does not report `prefers-color-scheme` reliably) and pushes
 * updates on NATIVE_SCHEME_EVENT; in a browser it is the media query.
 */
function readSystemScheme(): ShellScheme {
  const native = nativeSystemScheme();
  if (native) return native;
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

interface ThemeContextValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'system',
  setMode: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(readInitialMode);
  const [systemScheme, setSystemScheme] = useState<ShellScheme>(readSystemScheme);

  // Follow the device: shell events (native) or the media query (browser).
  useEffect(() => {
    let media: MediaQueryList | null = null;
    const onMedia = () => {
      if (!nativeSystemScheme()) setSystemScheme(media?.matches ? 'dark' : 'light');
    };
    const onShell = (event: Event) => {
      const scheme = (event as CustomEvent<{ scheme?: string }>).detail?.scheme;
      if (scheme === 'dark' || scheme === 'light') setSystemScheme(scheme);
    };
    try {
      media = window.matchMedia('(prefers-color-scheme: dark)');
      media.addEventListener('change', onMedia);
    } catch {
      media = null;
    }
    window.addEventListener(NATIVE_SCHEME_EVENT, onShell);
    onMedia();
    return () => {
      media?.removeEventListener('change', onMedia);
      window.removeEventListener(NATIVE_SCHEME_EVENT, onShell);
    };
  }, []);

  // The concrete palette in effect right now (system resolves to Light / Dark A).
  const resolved: ShellScheme = mode === 'system' ? systemScheme : mode === 'light' ? 'light' : 'dark';

  useEffect(() => {
    const root = document.documentElement;
    // Pin the resolved theme on <html>. Never remove the attribute: the WebView's
    // prefers-color-scheme can disagree with the app, and the phone's status bar
    // must show exactly what the page shows.
    root.setAttribute('data-theme', mode === 'system' ? systemScheme : mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Storage unavailable — the choice lasts for this session only.
    }
    // Tell the native shell which way the status bar icons should render.
    notifyNative({ type: 'ksbsa:theme', resolved, mode });
  }, [mode, systemScheme, resolved]);

  const setMode = useCallback((next: ThemeMode) => setModeState(next), []);

  return <ThemeContext.Provider value={{ mode, setMode }}>{children}</ThemeContext.Provider>;
}
