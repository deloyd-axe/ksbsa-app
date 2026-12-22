
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'system' | 'light' | 'dark' | 'dark-b';

export interface Palette {
  paper: string; surface: string; surface2: string; field: string; tile: string;
  ink: string; ink2: string; muted: string; line: string;
  blue: string; bluePress: string; blueTint: string; blueInk: string;
  danger: string; success: string;
}

const LIGHT: Palette = {
  paper: '#FDFDFC', surface: '#FFFFFF', surface2: '#F6F7F9', field: '#F2F3F5', tile: '#F6F7F9',
  ink: '#15171C', ink2: '#3F3D38', muted: '#5C584F', line: 'rgba(21,23,28,0.08)',
  blue: '#004AAD', bluePress: '#00398A', blueTint: '#E7EFFA', blueInk: '#004AAD',
  danger: '#B3261E', success: '#1F7A4D',
};
const DARK: Palette = {
  paper: '#0E1014', surface: '#171A20', surface2: '#1D2129', field: '#1D2129', tile: '#171A20',
  ink: '#F3F1EA', ink2: '#C9C5BA', muted: '#A6A299', line: 'rgba(243,241,234,0.10)',
  blue: '#2F6FE0', bluePress: '#2559B8', blueTint: '#16233A', blueInk: '#7FB0FF',
  danger: '#FF8A80', success: '#6FD3A0',
};
const DARK_B: Palette = {
  ...DARK, muted: '#96928A', line: 'rgba(243,241,234,0.10)',
};

interface ThemeValue { mode: ThemeMode; resolved: 'light' | 'dark' | 'dark-b'; c: Palette; setMode: (m: ThemeMode) => void; isDark: boolean }
const ThemeCtx = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  useEffect(() => {
    AsyncStorage.getItem('ksbsa-mobile:theme').then((raw) => {
      if (raw === 'light' || raw === 'dark' || raw === 'dark-b' || raw === 'system') setModeState(raw);
    }).catch(() => {});
  }, []);
  const setMode = (next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem('ksbsa-mobile:theme', next).catch(() => {});
  };
  const resolved = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
  const c = resolved === 'light' ? LIGHT : resolved === 'dark-b' ? DARK_B : DARK;
  const value = useMemo(() => ({ mode, resolved, c, setMode, isDark: resolved !== 'light' }), [mode, resolved]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useTheme(): ThemeValue {
  const v = useContext(ThemeCtx);
  if (!v) throw new Error('useTheme outside provider');
  return v;
}

export const FONT = {
  body: 'Onest-500', medium: 'Onest-600', bold: 'Onest-700', display: 'Nunito-800', heavy: 'Nunito-900',
} as const;
