import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FONTS, useTheme } from '@/lib/theme';

const Ctx = createContext<(message: string) => void>(() => {});

/** `const toast = useToast(); toast('Saved')` */
export const useToast = () => useContext(Ctx);

/** The template's toast: ink pill, mono capitals, fades in/out after 2.4 s. Mount once, inside ThemeProvider. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState('');
  const [anim] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const show = useCallback(
    (text: string) => {
      setMessage(text);
      if (timer.current) clearTimeout(timer.current);
      Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
      timer.current = setTimeout(() => {
        Animated.timing(anim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
      }, 2400);
    },
    [anim],
  );

  return (
    <Ctx.Provider value={show}>
      {children}
      <Animated.View
        pointerEvents="none"
        style={[s.wrap, { bottom: 32 + insets.bottom, opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }]}>
        <View style={[s.pill, { backgroundColor: c.text }]}>
          <Text style={[s.text, { color: c.background }]}>{message}</Text>
        </View>
      </Animated.View>
    </Ctx.Provider>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 20, right: 20, alignItems: 'center', zIndex: 10000, elevation: 10 },
  pill: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 2,
    shadowColor: '#221C10',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  text: { fontFamily: FONTS.mono, fontSize: 10.5, letterSpacing: 1.05, textTransform: 'uppercase', textAlign: 'center' },
});
