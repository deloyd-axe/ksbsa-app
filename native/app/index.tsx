import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Linking,
  View,
  useColorScheme,
  useWindowDimensions,
} from 'react-native';
import { WebView as RNWebView, type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';
import * as WebBrowser from 'expo-web-browser';
import * as ExpoLinking from 'expo-linking';
import * as ScreenCapture from 'expo-screen-capture';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SignInView } from '../components/SignInView';
import { SESSION_KEY, WEB_APP_URL, parseSessionFromUrl, type StoredSession } from '../lib/webapp';
import { handleBridgeCall } from '../lib/nativeBridge';

type Phase = 'loading' | 'signed-out' | 'app';
type Scheme = 'light' | 'dark';

interface WebViewHandle {
  injectJavaScript: (script: string) => void;
  reload: () => void;
  goBack: () => void;
}

/** react-native-webview 14 ships props that collapse to `never` under RN 0.88 typings — pin the shape we use. */
const WebView = RNWebView as unknown as React.ComponentType<
  WebViewProps & { ref?: React.Ref<WebViewHandle>; key?: string }
>;

/** The preview's design width — the page lays out at 393 CSS px and scales to the phone. */
const DESIGN_WIDTH = 393;

const ARCHIVE_KEYS = ['ksbsa-mobile:profile', 'ksbsa-mobile:profiles', 'ksbsa-mobile:theme'] as const;

const LIGHT_BG = '#FDFDFC';
const DARK_BG = '#0E1014';
const BLUE = '#004AAD';
const CAPTURE_KEY = 'ksbsa-quiz-session';
const WHATSAPP_URL = 'https://wa.me/233509343214';
const EMAIL_URL = 'mailto:garailabs@gmail.com';

/** Pulls the device archive written by the previous native build (profile, accounts, theme). */
async function loadArchive(activeSub: string): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  try {
    const entries = await AsyncStorage.multiGet([...ARCHIVE_KEYS]);
    for (const [key, value] of entries) {
      if (key && typeof value === 'string' && value.length > 0) out[key] = value;
    }
  } catch {
    // no archive — the web app starts fresh for this account
  }
  // Older builds stored only the active profile — backfill the per-sub archive.
  if (!out['ksbsa-mobile:profiles'] && out['ksbsa-mobile:profile']) {
    try {
      const profile = JSON.parse(out['ksbsa-mobile:profile']) as { sub?: string };
      if (profile && typeof profile.sub === 'string' && profile.sub === activeSub) {
        out['ksbsa-mobile:profiles'] = JSON.stringify({ [profile.sub]: profile });
      }
    } catch {
      // malformed legacy profile — ignore
    }
  }
  return out;
}

/**
 * Native shell: the live web app is the single source of truth for every
 * screen, so the phone shows exactly what the preview shows. The only native
 * surface is the sign-in deck; Google itself runs in the system auth tab.
 */
export default function AppShell() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const webScheme: Scheme = isDark ? 'dark' : 'light';
  const { width: windowWidth } = useWindowDimensions();
  const webRef = useRef<WebViewHandle>(null);

  const [phase, setPhase] = useState<Phase>('loading');
  const [session, setSession] = useState<StoredSession | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [archive, setArchive] = useState<Record<string, string>>({});
  /** Theme resolved by the web app (System / Light / Dark A / Dark B) — drives the status bar. */
  const [appTheme, setAppTheme] = useState<Scheme>(webScheme);
  const captureSubRef = useRef<ScreenCapture.Subscription | null>(null);

  const setScreenCaptureAllowed = useCallback(async (allow: boolean) => {
    if (allow) {
      captureSubRef.current?.remove();
      captureSubRef.current = null;
      await ScreenCapture.allowScreenCaptureAsync(CAPTURE_KEY).catch(() => {});
      return;
    }
    await ScreenCapture.preventScreenCaptureAsync(CAPTURE_KEY).catch(() => {});
    if (!captureSubRef.current) {
      captureSubRef.current = ScreenCapture.addScreenshotListener(() => {
        webRef.current?.injectJavaScript(
          "window.dispatchEvent(new CustomEvent('ksbsa-native-screenshot'));true;",
        );
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      captureSubRef.current?.remove();
      captureSubRef.current = null;
      void ScreenCapture.allowScreenCaptureAsync(CAPTURE_KEY).catch(() => {});
    };
  }, []);

  // Keep the status bar in step with the system scheme until the page reports its own.
  useEffect(() => {
    setAppTheme(webScheme);
  }, [webScheme]);

  const acceptSession = useCallback(async (next: StoredSession) => {
    setBusy(false);
    setError('');
    setArchive(await loadArchive(next.sub));
    setSession(next);
    setPhase('app');
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  // Boot: deep link or stored session.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const initial = await ExpoLinking.getInitialURL().catch(() => null);
      const fromLink = initial ? parseSessionFromUrl(initial) : null;
      if (fromLink) {
        await acceptSession(fromLink);
        return;
      }
      const raw = await AsyncStorage.getItem(SESSION_KEY).catch(() => null);
      let stored: StoredSession | null = null;
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as StoredSession;
          if (parsed && typeof parsed.sub === 'string') stored = parsed;
        } catch {
          stored = null;
        }
      }
      if (cancelled) return;
      if (stored) {
        setArchive(await loadArchive(stored.sub));
        if (cancelled) return;
        setSession(stored);
        setPhase('app');
      } else {
        setPhase('signed-out');
      }
    })();
    const subscription = Linking.addEventListener('url', (event) => {
      const parsed = parseSessionFromUrl(event.url);
      if (parsed) void acceptSession(parsed);
    });
    return () => {
      cancelled = true;
      subscription.remove();
    };
  }, [acceptSession]);

  // Google sign-in: the web gate runs in the system auth tab (deck removed there), then `ksbsa://auth`.
  const signIn = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await WebBrowser.openAuthSessionAsync(`${WEB_APP_URL}/sign-in?native=1`, 'ksbsa://auth');
      if (result.type === 'success' && result.url) {
        const parsed = parseSessionFromUrl(result.url);
        if (parsed) {
          await acceptSession(parsed);
          return;
        }
      }
      setBusy(false);
    } catch {
      setBusy(false);
      setError('Could not open Google sign-in. Try again.');
    }
  }, [busy, acceptSession]);

  const replyBridge = useCallback((id: string, ok: boolean, payload: unknown) => {
    const json = JSON.stringify(payload === undefined ? null : payload);
    webRef.current?.injectJavaScript(
      `window.__ksbsaBridgeResolve && window.__ksbsaBridgeResolve(${JSON.stringify(id)},${ok ? 'true' : 'false'},${json});true;`,
    );
  }, []);

  /**
   * Runs in the WebView before the web app boots:
   * 1. Seeds localStorage from the device archive (session, profile, profiles, theme) so a
   *    returning student lands on Home — existing web values are never overwritten.
   * 2. Tells the page which way the device scheme is (`window.__ksbsaShell.scheme`) — the
   *    WebView's own prefers-color-scheme is unreliable, so "System" follows this value.
   * 3. Pins `--safe-top` / `--safe-bottom` in the page's **design pixels** (the page lays out
   *    at 393 CSS px and the phone scales it, so device dp insets are multiplied by 393/width).
   *    The page draws edge-to-edge behind the transparent status bar — no RN padding.
   * 4. Exposes `window.KSBSAStorage` (Android SAF folder picker + saves + share) and
   *    `navigator.share`, forwarding calls to the native bridge in `lib/nativeBridge.ts`.
   */
  const bootScript = useMemo(() => {
    if (!session) return '';
    const entries: Record<string, string> = { ...archive, [SESSION_KEY]: JSON.stringify(session) };
    const scale = DESIGN_WIDTH / (windowWidth || DESIGN_WIDTH);
    const safeTopDesign = (insets.top * scale).toFixed(2);
    const safeBottomDesign = (insets.bottom * scale).toFixed(2);
    return `(function(){try{
var s=${JSON.stringify(entries)};
for(var k in s){if(localStorage.getItem(k)===null)localStorage.setItem(k,s[k]);}
window.__ksbsaShell=window.__ksbsaShell||{};window.__ksbsaShell.scheme=${JSON.stringify(webScheme)};
var root=document.documentElement;
var applySafe=function(){try{var st=document.getElementById('ksbsa-shell-style');if(!st){st=document.createElement('style');st.id='ksbsa-shell-style';st.textContent=':root{--safe-top:${safeTopDesign}px !important;--safe-bottom:${safeBottomDesign}px !important;}';if(root){(document.head||root).appendChild(st);}}}catch(e){}};
if(root){applySafe();}else{document.addEventListener('DOMContentLoaded',applySafe);}
var pending={},seq=0;
var post=function(m){try{window.ReactNativeWebView.postMessage(JSON.stringify(m));}catch(e){}};
var call=function(method,args){return new Promise(function(resolve,reject){var id=String(++seq);pending[id]={resolve:resolve,reject:reject};post({type:'ksbsa:bridge',id:id,method:method,args:args||{}});});};
window.__ksbsaBridgeResolve=function(id,ok,payload){var p=pending[id];if(!p)return;delete pending[id];if(ok){p.resolve(payload);}else{p.reject(new Error(typeof payload==='string'&&payload?payload:'Something went wrong.'));}};
window.KSBSAStorage={pickDownloadFolder:function(){return call('pickDownloadFolder',{});},saveFile:function(o){return call('saveFile',o);},shareFile:function(o){return call('shareFile',o);},clearDownloadFolder:function(){return call('clearDownloadFolder',{});}};
try{if(typeof navigator.share!=='function'){Object.defineProperty(navigator,'share',{configurable:true,value:function(d){return call('share',d||{});}});}}catch(e){}
}catch(e){}})();true;`;
  }, [session, archive, insets.top, insets.bottom, windowWidth, webScheme]);

  // Push live device-scheme changes into the open page ("System" appearance follows the phone).
  useEffect(() => {
    if (phase !== 'app') return;
    webRef.current?.injectJavaScript(
      `(function(){try{window.__ksbsaShell=window.__ksbsaShell||{};window.__ksbsaShell.scheme=${JSON.stringify(webScheme)};window.dispatchEvent(new CustomEvent('ksbsa-scheme',{detail:{scheme:${JSON.stringify(webScheme)}}}));}catch(e){}})();true;`,
    );
  }, [webScheme, phase]);

  const onWebMessage = useCallback(
    async (event: WebViewMessageEvent) => {
      try {
        const data = JSON.parse(event.nativeEvent.data) as {
          type?: string;
          session?: StoredSession;
          id?: string;
          method?: string;
          args?: Record<string, unknown>;
          resolved?: string;
          allow?: boolean;
          profile?: unknown;
          profiles?: unknown;
        };
        if (data.type === 'ksbsa:screen-capture' && typeof data.allow === 'boolean') {
          void setScreenCaptureAllowed(data.allow);
        } else if (data.type === 'ksbsa:signed-out') {
          await AsyncStorage.removeItem(SESSION_KEY).catch(() => {});
          setSession(null);
          setPhase('signed-out');
        } else if (data.type === 'ksbsa:session' && data.session && typeof data.session.sub === 'string') {
          setSession(data.session);
          await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(data.session)).catch(() => {});
        } else if (data.type === 'ksbsa:profiles') {
          // Mirror the web profile archive into AsyncStorage so clearing WebView data
          // never forces a returning student through onboarding again.
          const writes: [string, string][] = [];
          if (data.profile) writes.push(['ksbsa-mobile:profile', JSON.stringify(data.profile)]);
          if (data.profiles) writes.push(['ksbsa-mobile:profiles', JSON.stringify(data.profiles)]);
          if (writes.length > 0) await AsyncStorage.multiSet(writes).catch(() => {});
        } else if (data.type === 'ksbsa:theme') {
          if (data.resolved === 'light' || data.resolved === 'dark') setAppTheme(data.resolved);
        } else if (data.type === 'ksbsa:back-root') {
          BackHandler.exitApp();
        } else if (data.type === 'ksbsa:bridge' && typeof data.id === 'string' && typeof data.method === 'string') {
          try {
            const result = await handleBridgeCall(data.method, data.args ?? {});
            replyBridge(data.id, true, result);
          } catch (err) {
            replyBridge(data.id, false, err instanceof Error ? err.message : String(err));
          }
        }
      } catch {
        // ignore non-JSON messages
      }
    },
    [replyBridge, setScreenCaptureAllowed],
  );

  // Android hardware back: walk the SPA history first, exit at the root.
  useEffect(() => {
    if (phase !== 'app') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      webRef.current?.injectJavaScript(
        "if (window.history.state && typeof window.history.state.idx === 'number' && window.history.state.idx > 0) { window.history.back(); } else { window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ksbsa:back-root' })); } true;",
      );
      return true;
    });
    return () => subscription.remove();
  }, [phase]);

  const bg = appTheme === 'dark' ? DARK_BG : LIGHT_BG;
  const statusBarStyle: 'light' | 'dark' = appTheme === 'dark' ? 'light' : 'dark';

  if (phase === 'loading') {
    return (
      <View style={{ flex: 1, backgroundColor: BLUE, alignItems: 'center', justifyContent: 'center' }}>
        <StatusBar style="light" />
        <ActivityIndicator color="#FFFFFF" />
      </View>
    );
  }

  if (phase === 'signed-out') {
    return (
      <View style={{ flex: 1, backgroundColor: BLUE }}>
        <StatusBar style="light" />
        <SignInView
          busy={busy}
          error={error}
          onGoogle={() => void signIn()}
          onWhatsApp={() => {
            Linking.openURL(WHATSAPP_URL).catch(() => {});
          }}
          onEmail={() => {
            Linking.openURL(EMAIL_URL).catch(() => {});
          }}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      {/* The status bar follows the theme the app is actually showing (not just the system's). */}
      <StatusBar style={statusBarStyle} />
      <WebView
        key={`${session?.sub ?? 'guest'}:${session?.signedInAt ?? 0}`}
        ref={webRef}
        source={{ uri: `${WEB_APP_URL}/` }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        /* Android: honours the page's 393px design viewport and scales it to the phone width. */
        scalesPageToFit
        setSupportMultipleWindows={false}
        allowsBackForwardNavigationGestures
        overScrollMode="never"
        injectedJavaScriptBeforeContentLoaded={bootScript}
        onMessage={(event) => void onWebMessage(event)}
        onContentProcessDidTerminate={() => webRef.current?.reload()}
        onShouldStartLoadWithRequest={(request: { url: string }) => {
          const url = request.url;
          if (
            url.startsWith('about:') ||
            url.startsWith(WEB_APP_URL) ||
            url.startsWith('https://accounts.google.com') ||
            url.startsWith('https://ksbsamaterials.vercel.app') ||
            url.startsWith('https://openidconnect.googleapis.com')
          ) {
            return true;
          }
          if (url.startsWith('mailto:') || url.startsWith('tel:')) {
            Linking.openURL(url).catch(() => {});
            return false;
          }
          if (url.startsWith('http')) {
            WebBrowser.openBrowserAsync(url).catch(() => {});
            return false;
          }
          return true;
        }}
        startInLoadingState
        renderLoading={() => (
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator color={appTheme === 'dark' ? '#7FB0FF' : BLUE} />
          </View>
        )}
        style={{ flex: 1, backgroundColor: bg }}
        containerStyle={{ flex: 1, backgroundColor: bg }}
      />
    </View>
  );
}
