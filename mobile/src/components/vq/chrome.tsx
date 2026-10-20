import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Logo from '@/components/logo';
import { Icon, type IconName } from '@/components/vq/icons';
import { FONTS, useTheme } from '@/lib/theme';

export type Tab = 'Home' | 'Personalize' | 'Contacts' | 'Drafts';

/** Template bottom tabs: [key, label, icon]. */
const TABS: [Tab, string, IconName][] = [
  ['Home', 'Home', 'home'],
  ['Personalize', 'Style', 'style'],
  ['Contacts', 'People', 'people'],
  ['Drafts', 'Drafts', 'drafts'],
];

/* ───────────────────────── app bar ───────────────────────── */

/**
 * Template top bar: logo + serif name, theme toggle, "VQ" avatar with a small menu.
 * Renders the bar plus (when open) a full-screen overlay for the menu, so put it directly inside the screen's root View.
 */
export function AppBar({ onHome, onPrivacy, onTerms, onSignOut }: { onHome: () => void; onPrivacy: () => void; onTerms: () => void; onSignOut: () => void }) {
  const { c, dark, toggle } = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const pick = (fn: () => void) => () => { setOpen(false); fn(); };

  return (
    <>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <View style={[s.bar, { height: 58 + insets.top, paddingTop: insets.top, backgroundColor: c.background, borderBottomColor: c.border }]}>
        <Pressable accessibilityRole="link" accessibilityLabel="Home" onPress={onHome} style={s.left}>
          <Logo size={28} />
          <Text style={[s.brand, { color: c.text }]}>VeloceQivra</Text>
        </Pressable>
        <View style={s.right}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle theme"
            onPress={toggle}
            style={({ pressed }) => [s.circle, { borderColor: pressed ? c.text : c.border, backgroundColor: pressed ? c.paperDeep : 'transparent' }]}>
            <Icon name={dark ? 'sun' : 'moon'} size={16} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Menu"
            onPress={() => setOpen((o) => !o)}
            style={({ pressed }) => [s.circle, { borderColor: pressed ? c.text : c.border, backgroundColor: c.paperDeep }]}>
            <Text style={[s.avatar, { color: c.text }]}>VQ</Text>
          </Pressable>
        </View>
      </View>

      {open ? (
        <View style={s.overlay}>
          <Pressable accessibilityLabel="Close menu" style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
          <MenuPanel top={insets.top + 54}>
            <MenuItem label="Privacy policy" onPress={pick(onPrivacy)} />
            <MenuItem label="Terms of service" onPress={pick(onTerms)} />
            <MenuItem label="Sign out" onPress={pick(onSignOut)} />
          </MenuPanel>
        </View>
      ) : null}
    </>
  );
}

function MenuPanel({ top, children }: { top: number; children: React.ReactNode }) {
  const { c } = useTheme();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  }, [v]);
  return (
    <Animated.View
      style={[
        s.menu,
        { top, backgroundColor: c.surface, borderColor: c.border, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-4, 0] }) }] },
      ]}>
      {children}
    </Animated.View>
  );
}

function MenuItem({ label, onPress }: { label: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="menuitem" onPress={onPress} style={({ pressed }) => [s.menuItem, pressed && { backgroundColor: c.paperDeep }]}>
      {({ pressed }) => <Text style={[s.menuText, { color: pressed ? c.text : c.sub }]}>{label}</Text>}
    </Pressable>
  );
}

/* ───────────────────────── tab bar ───────────────────────── */

/** Template bottom tab bar. Pass `tab={null}` when no tab should look selected. */
export function TabBar({ tab, onChange }: { tab: Tab | null; onChange: (t: Tab) => void }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.tabBar, { backgroundColor: c.background, borderTopColor: c.border, paddingBottom: Math.max(6, insets.bottom) }]}>
      {TABS.map(([key, label, icon]) => (
        <TabItem key={key} label={label} icon={icon} active={tab === key} onPress={() => onChange(key)} />
      ))}
    </View>
  );
}

function TabItem({ label, icon, active, onPress }: { label: string; icon: IconName; active: boolean; onPress: () => void }) {
  const { c } = useTheme();
  const [v] = useState(() => new Animated.Value(active ? 1 : 0));
  useEffect(() => {
    Animated.timing(v, { toValue: active ? 1 : 0, duration: 250, useNativeDriver: true }).start();
  }, [active, v]);
  const color = active ? c.text : c.muted;
  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={label} onPress={onPress} style={s.tab}>
      <Animated.View style={[s.tabLine, { backgroundColor: c.text, transform: [{ scaleX: v }] }]} />
      <View style={{ transform: [{ translateY: active ? -1 : 0 }] }}>
        <Icon name={icon} size={20} color={color} />
      </View>
      <Text style={[s.tabLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}

/* ───────────────────────── page transition ───────────────────────── */

/** The template's pageIn: fade + 4px rise over 250 ms. Give it a changing `key` to replay on tab change. */
export function FadeIn({ children }: { children: React.ReactNode }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 250, useNativeDriver: true }).start();
  }, [v]);
  return <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [4, 0] }) }] }}>{children}</Animated.View>;
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, borderBottomWidth: 1, zIndex: 10 },
  left: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brand: { fontFamily: FONTS.serif, fontSize: 21, lineHeight: 24, letterSpacing: 0.1 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  circle: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  avatar: { fontFamily: FONTS.mono, fontSize: 10, letterSpacing: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 50, elevation: 50 },
  menu: {
    position: 'absolute',
    right: 20,
    minWidth: 170,
    borderWidth: 1,
    borderRadius: 2,
    paddingVertical: 6,
    shadowColor: '#221C10',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  menuItem: { paddingVertical: 10, paddingHorizontal: 16 },
  menuText: { fontFamily: FONTS.sans, fontSize: 12.5 },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, paddingTop: 6, paddingHorizontal: 4 },
  tab: { flex: 1, alignItems: 'center', gap: 5, paddingTop: 8, paddingBottom: 6, paddingHorizontal: 4 },
  tabLine: { position: 'absolute', top: -6, alignSelf: 'center', width: 22, height: 1.5 },
  tabLabel: { fontFamily: FONTS.mono, fontSize: 9, letterSpacing: 1.26, textTransform: 'uppercase' },
});
