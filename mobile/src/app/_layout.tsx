<<<<<<< HEAD
import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  InstrumentSans_700Bold,
} from '@expo-google-fonts/instrument-sans';
import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from '@expo-google-fonts/instrument-serif';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Slot, ThemeProvider as NavTheme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { ToastProvider } from '@/components/vq/toast';
import { FONTS, ThemeProvider, useTheme } from '@/lib/theme';

SplashScreen.preventAutoHideAsync();

function Shell() {
  const { dark, c } = useTheme();
  const base = dark ? DarkTheme : DefaultTheme;
  return (
    <NavTheme
      value={{
        ...base,
        colors: { ...base.colors, background: c.background, card: c.background, text: c.text, border: c.border, primary: c.primary },
      }}>
      <Slot />
    </NavTheme>
  );
}

export default function TabLayout() {
  const [loaded, error] = useFonts({
    [FONTS.sans]: InstrumentSans_400Regular,
    [FONTS.sansMedium]: InstrumentSans_500Medium,
    [FONTS.sansSemiBold]: InstrumentSans_600SemiBold,
    [FONTS.sansBold]: InstrumentSans_700Bold,
    [FONTS.serif]: InstrumentSerif_400Regular,
    [FONTS.serifItalic]: InstrumentSerif_400Regular_Italic,
  });

  // The native splash stays up until the fonts are ready (preventAutoHideAsync above).
  // If a font fails to load we continue anyway so the app never gets stuck.
  const ready = loaded || !!error;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <ThemeProvider>
      <ToastProvider>
        <Shell />
      </ToastProvider>
=======
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <AppTabs />
>>>>>>> d285df0d4941a07ee27bd7dc1a8fdabc026dc03f
    </ThemeProvider>
  );
}
