import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform, useColorScheme } from 'react-native';

import { getItem, setItem } from '@/lib/api';

/**
 * Paper / ink palette from the DeepSeek template.
 * The old key names are kept so existing screens keep working; only the values changed.
 * `primary` is the template's terracotta accent (screens still use it for buttons until Phase 2).
 */
export const LIGHT = {
  background: '#F3F0E9', // --paper
  surface: '#FAF8F3', // --surface
  primary: '#8C3A2B', // --accent
  text: '#16150F', // --ink
  muted: '#7A776C', // --muted
  border: '#D6D0C3', // --line
  green: '#2F7A4F',
  tint: '#EADBD3',
  tintText: '#742B1F',
  sub: '#4A4840', // --ink-soft
  faint: '#A19D90',
  track: '#D6D0C3',
  warnBg: '#FFF2D9',
  warn: '#946200',
  // new in Phase 1
  paperDeep: '#EAE6DC', // --paper-deep
  lineSoft: '#E4DFD3', // --line-soft
  accentDeep: '#742B1F', // pressed / hover accent
};
export const DARK: typeof LIGHT = {
  background: '#141312',
  surface: '#22211E',
  primary: '#D65C4B',
  text: '#F2EFE9',
  muted: '#858279',
  border: '#33312C',
  green: '#3CC38C',
  tint: '#3A2420',
  tintText: '#F0B8AE',
  sub: '#B5B2A8',
  faint: '#6B6860',
  track: '#33312C',
  warnBg: '#3A2E12',
  warn: '#F2C14E',
  paperDeep: '#1C1B19',
  lineSoft: '#292824',
  accentDeep: '#742B1F',
};
export type Colors = typeof LIGHT;

/**
 * Font family names. They match the keys passed to useFonts() in app/_layout.tsx.
 * Use the exact family per weight (React Native does not synthesise weights for custom fonts).
 */
export const FONTS = {
  sans: 'InstrumentSans_400Regular',
  sansMedium: 'InstrumentSans_500Medium',
  sansSemiBold: 'InstrumentSans_600SemiBold',
  sansBold: 'InstrumentSans_700Bold',
  serif: 'InstrumentSerif_400Regular',
  serifItalic: 'InstrumentSerif_400Regular_Italic',
  mono: Platform.select({ ios: 'Menlo', default: 'monospace' }) as string,
};

const KEY = 'vq_theme';
const Ctx = createContext({ c: LIGHT, dark: false, toggle: () => {} });

/** Follows the system scheme until the user picks one with the toggle. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme() === 'dark';
  const [pick, setPick] = useState<boolean | null>(null);
  useEffect(() => {
    getItem(KEY).then((v) => v && setPick(v === 'dark')).catch(() => {});
  }, []);
  const dark = pick ?? system;
  const toggle = () => {
    setPick(!dark);
    setItem(KEY, dark ? 'light' : 'dark').catch(() => {});
  };
  return <Ctx.Provider value={{ c: dark ? DARK : LIGHT, dark, toggle }}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);
