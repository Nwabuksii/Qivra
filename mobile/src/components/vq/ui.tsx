import React, { Children, useMemo, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';

import { type Colors, FONTS, useTheme } from '@/lib/theme';

/* Shared building blocks. Every value below is copied from the template's CSS (px -> RN units, em -> px). */

function makeStyles(c: Colors) {
  return StyleSheet.create({
    // typography
    eyebrow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12, alignSelf: 'flex-start' },
    eyebrowLine: { width: 18, height: 1, backgroundColor: c.border },
    eyebrowText: { fontFamily: FONTS.mono, fontSize: 9.5, letterSpacing: 1.9, textTransform: 'uppercase', color: c.muted },
    pageTitle: { fontFamily: FONTS.serif, color: c.text, letterSpacing: -0.7, marginBottom: 12 },
    pageBody: { fontFamily: FONTS.sans, fontSize: 14, lineHeight: 22.4, color: c.sub, marginBottom: 28 },
    muted: { fontFamily: FONTS.sans, fontSize: 12.5, lineHeight: 19.4, color: c.muted },
    mutedSmall: { fontSize: 11.5 },
    error: { fontFamily: FONTS.sans, fontSize: 12, color: c.primary, marginTop: 12, textAlign: 'center' },
    success: { fontFamily: FONTS.sansMedium, fontSize: 12, color: c.text, marginTop: 12, textAlign: 'center' },
    sectionHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginTop: 32, marginBottom: 14 },
    sectionTitle: { fontFamily: FONTS.sansSemiBold, fontSize: 14, letterSpacing: 0.14, color: c.text },

    // buttons and links
    btn: { minHeight: 46, paddingVertical: 14, paddingHorizontal: 20, borderWidth: 1, borderRadius: 2, alignItems: 'center', justifyContent: 'center' },
    btnText: { fontFamily: FONTS.sansMedium, fontSize: 11.5, letterSpacing: 1.6, textTransform: 'uppercase' },
    btnFull: { alignSelf: 'stretch' },
    btnDisabled: { opacity: 0.35 },
    link: { fontFamily: FONTS.sansMedium, fontSize: 11, letterSpacing: 1.54, textTransform: 'uppercase' },
    linkBtn: { fontFamily: FONTS.sans, fontSize: 11.5, textDecorationLine: 'underline' },

    // cards
    cardStatus: { padding: 20, borderWidth: 1, borderColor: c.border, borderRadius: 2, marginBottom: 32, backgroundColor: c.surface },
    cardForm: { padding: 20, borderWidth: 1, borderColor: c.border, borderRadius: 2, marginBottom: 8, backgroundColor: c.surface },
    cardPreview: { marginVertical: 24, padding: 20, borderWidth: 1, borderColor: c.border, borderRadius: 2, backgroundColor: c.paperDeep },
    cardTip: { marginTop: 24, paddingVertical: 18, paddingHorizontal: 20, borderWidth: 1, borderColor: c.border, borderRadius: 2, backgroundColor: c.paperDeep },
    cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
    iconCircle: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border, borderRadius: 999 },
    cardTitle: { fontFamily: FONTS.sansSemiBold, fontSize: 13.5, color: c.text, marginBottom: 1 },
    cardDesc: { fontFamily: FONTS.sans, fontSize: 12.5, lineHeight: 19.4, color: c.sub, marginBottom: 16 },
    badge: { fontFamily: FONTS.mono, fontSize: 8.5, letterSpacing: 1.36, textTransform: 'uppercase', color: c.muted, paddingVertical: 4, paddingHorizontal: 8, borderWidth: 1, borderColor: c.border, borderRadius: 2, marginLeft: 'auto', overflow: 'hidden' },
    badgeAccent: { color: c.primary, borderColor: c.primary },
    divider: { height: 1, backgroundColor: c.border, marginBottom: 14 },
    listCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderWidth: 1, borderColor: c.border, borderRadius: 2, backgroundColor: c.surface, marginBottom: 8 },
    listTitle: { fontFamily: FONTS.sansSemiBold, fontSize: 13, color: c.text, marginBottom: 2 },
    chevron: { fontFamily: FONTS.sans, fontSize: 18, color: c.muted },
    tipTitle: { fontFamily: FONTS.serif, fontSize: 17, color: c.text, marginBottom: 4 },
    tipBody: { fontFamily: FONTS.sans, fontSize: 12.5, lineHeight: 20, color: c.sub },
    cardLabel: { fontFamily: FONTS.mono, fontSize: 9.5, letterSpacing: 1.71, textTransform: 'uppercase', color: c.muted, marginBottom: 16 },
    previewLabel: { fontFamily: FONTS.mono, fontSize: 9, letterSpacing: 1.8, textTransform: 'uppercase', color: c.primary, marginBottom: 12 },
    previewMessage: { fontFamily: FONTS.serif, fontSize: 19, lineHeight: 25.65, letterSpacing: -0.1, color: c.text, marginBottom: 10 },

    // forms
    field: { marginBottom: 16 },
    fieldLabel: { fontFamily: FONTS.mono, fontSize: 9.5, letterSpacing: 1.52, textTransform: 'uppercase', color: c.muted, marginBottom: 8 },
    input: { paddingVertical: 12, paddingHorizontal: 14, fontFamily: FONTS.sans, fontSize: 14, lineHeight: 21, color: c.text, backgroundColor: c.background, borderWidth: 1, borderColor: c.border, borderRadius: 2 },
    inputFocus: { borderColor: c.text, backgroundColor: c.surface },
    textarea: { minHeight: 96, textAlignVertical: 'top' },
    choiceGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 20 },
    choice: { flex: 1, minWidth: 0, minHeight: 44, paddingVertical: 12, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 2 },
    choiceOn: { backgroundColor: c.text, borderColor: c.text },
    choiceText: { fontFamily: FONTS.sansMedium, fontSize: 11.5, letterSpacing: 0.23, color: c.sub },
    choiceTextOn: { color: c.background },

    // toggles
    toggleList: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.border, marginBottom: 24 },
    toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 20, paddingVertical: 16 },
    toggleRowBorder: { borderTopWidth: 1, borderTopColor: c.border },
    toggleTitle: { fontFamily: FONTS.sansSemiBold, fontSize: 13, color: c.text, marginBottom: 2 },
    switch: { width: 40, height: 24, borderRadius: 12, padding: 3 },
    thumb: { width: 18, height: 18, borderRadius: 9, backgroundColor: c.background, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  });
}

export function useUi() {
  const { c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  return { c, s };
}

/* ───────────────────────── typography ───────────────────────── */

export function Eyebrow({ children }: { children: React.ReactNode }) {
  const { s } = useUi();
  return (
    <View style={s.eyebrow}>
      <View style={s.eyebrowLine} />
      <Text style={s.eyebrowText}>{children}</Text>
    </View>
  );
}

/** Serif page title. Wrap emphasised words in <Em>. Size follows the template: 8% of the width, between 30.4 and 36.8. */
export function PageTitle({ children }: { children: React.ReactNode }) {
  const { s } = useUi();
  const { width } = useWindowDimensions();
  const size = Math.min(36.8, Math.max(30.4, width * 0.08));
  // The template uses line-height 1; 1.05 stops Android clipping descenders.
  return <Text style={[s.pageTitle, { fontSize: size, lineHeight: size * 1.05 }]}>{children}</Text>;
}

export function Em({ children }: { children: React.ReactNode }) {
  return <Text style={{ fontFamily: FONTS.serifItalic }}>{children}</Text>;
}

export function PageBody({ children }: { children: React.ReactNode }) {
  const { s } = useUi();
  return <Text style={s.pageBody}>{children}</Text>;
}

export function Muted({ children, small, style }: { children: React.ReactNode; small?: boolean; style?: StyleProp<TextStyle> }) {
  const { s } = useUi();
  return <Text style={[s.muted, small && s.mutedSmall, style]}>{children}</Text>;
}

export function ErrorText({ children }: { children: React.ReactNode }) {
  const { s } = useUi();
  return <Text style={s.error}>{children}</Text>;
}

export function SuccessText({ children }: { children: React.ReactNode }) {
  const { s } = useUi();
  return <Text style={s.success}>{children}</Text>;
}

export function SectionTitle({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const { s } = useUi();
  return <Text style={[s.sectionTitle, { marginBottom: 12 }, style]}>{children}</Text>;
}

/** Section title on the left, optional action (e.g. <LinkText>) on the right. */
export function SectionHead({ title, right }: { title: string; right?: React.ReactNode }) {
  const { s } = useUi();
  return (
    <View style={s.sectionHead}>
      <Text style={s.sectionTitle}>{title}</Text>
      {right}
    </View>
  );
}

/* ───────────────────────── buttons and links ───────────────────────── */

type Variant = 'primary' | 'outline' | 'ghost' | 'danger';

export function Button({
  title, onPress, variant = 'primary', full, disabled, style,
}: {
  title: string; onPress?: () => void; variant?: Variant; full?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const { c, s } = useUi();
  const look = (pressed: boolean): { bg: string; fg: string; border: string } => {
    switch (variant) {
      case 'outline': return { bg: 'transparent', fg: c.text, border: pressed ? c.text : c.border };
      case 'ghost': return { bg: 'transparent', fg: pressed ? c.text : c.muted, border: 'transparent' };
      case 'danger': return { bg: pressed ? c.accentDeep : c.primary, fg: c.background, border: pressed ? c.accentDeep : c.primary };
      default: return { bg: pressed ? c.primary : c.text, fg: c.background, border: pressed ? c.primary : c.text };
    }
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => {
        const l = look(pressed && !disabled);
        return [s.btn, { backgroundColor: l.bg, borderColor: l.border }, full && s.btnFull, disabled && s.btnDisabled, pressed && !disabled && { transform: [{ scale: 0.98 }] }, style];
      }}>
      {({ pressed }) => <Text style={[s.btnText, { color: look(pressed && !disabled).fg }]}>{title}</Text>}
    </Pressable>
  );
}

/** Small uppercase text button, e.g. "Customize →". */
export function LinkText({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) {
  const { c, s } = useUi();
  return (
    <Pressable accessibilityRole="link" onPress={onPress} hitSlop={8}>
      {({ pressed }) => <Text style={[s.link, { color: pressed ? c.primary : c.text }]}>{children}</Text>}
    </Pressable>
  );
}

/** Quiet underlined text button. `danger` uses the accent colour. */
export function LinkBtn({ children, onPress, danger }: { children: React.ReactNode; onPress?: () => void; danger?: boolean }) {
  const { c, s } = useUi();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8}>
      {({ pressed }) => (
        <Text style={[s.linkBtn, { color: danger ? (pressed ? c.accentDeep : c.primary) : pressed ? c.text : c.muted }]}>{children}</Text>
      )}
    </Pressable>
  );
}

/* ───────────────────────── cards ───────────────────────── */

export function DividerLine() {
  const { s } = useUi();
  return <View style={s.divider} />;
}

/** variant: status (home card), form (inputs inside), preview (paper-deep), tip (paper-deep, serif title). */
export function Card({ variant = 'form', children, style }: { variant?: 'status' | 'form' | 'preview' | 'tip'; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { s } = useUi();
  const base = variant === 'status' ? s.cardStatus : variant === 'preview' ? s.cardPreview : variant === 'tip' ? s.cardTip : s.cardForm;
  return <View style={[base, style]}>{children}</View>;
}

/** Round outlined icon holder: 40 on the status card, 38 on list cards. Put an emoji or glyph inside. */
export function IconCircle({ size = 38, accent, children }: { size?: number; accent?: boolean; children: React.ReactNode }) {
  const { c, s } = useUi();
  return (
    <View style={[s.iconCircle, { width: size, height: size }]}>
      <Text style={{ fontSize: size === 40 ? 16 : 15, color: accent ? c.primary : c.text }}>{children}</Text>
    </View>
  );
}

export function Badge({ children, accent }: { children: React.ReactNode; accent?: boolean }) {
  const { s } = useUi();
  return <Text style={[s.badge, accent && s.badgeAccent]}>{children}</Text>;
}

/** Top row of the status card: icon, title + subtitle, badge on the right. Use inside <Card variant="status">. */
export function StatusCardTop({ icon = '✦', title, subtitle, badge, badgeAccent }: { icon?: string; title: string; subtitle?: string; badge?: string; badgeAccent?: boolean }) {
  const { s } = useUi();
  return (
    <View style={s.cardTop}>
      <IconCircle size={40} accent>{icon}</IconCircle>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={s.cardTitle}>{title}</Text>
        {subtitle ? <Muted>{subtitle}</Muted> : null}
      </View>
      {badge ? <Badge accent={badgeAccent}>{badge}</Badge> : null}
    </View>
  );
}

export function CardDesc({ children }: { children: React.ReactNode }) {
  const { s } = useUi();
  return <Text style={s.cardDesc}>{children}</Text>;
}

export function ListCard({ icon, title, subtitle, onPress }: { icon: string; title: string; subtitle?: string; onPress?: () => void }) {
  const { c, s } = useUi();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.listCard, pressed && { backgroundColor: c.paperDeep }]}>
      <IconCircle>{icon}</IconCircle>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={s.listTitle}>{title}</Text>
        {subtitle ? <Muted>{subtitle}</Muted> : null}
      </View>
      <Text style={s.chevron}>›</Text>
    </Pressable>
  );
}

export function TipCard({ title, children }: { title: string; children: React.ReactNode }) {
  const { s } = useUi();
  return (
    <Card variant="tip">
      <Text style={s.tipTitle}>{title}</Text>
      <Text style={s.tipBody}>{children}</Text>
    </Card>
  );
}

/** Small mono caption at the top of a form card. */
export function CardLabel({ children }: { children: React.ReactNode }) {
  const { s } = useUi();
  return <Text style={s.cardLabel}>{children}</Text>;
}

export function PreviewLabel({ children }: { children: React.ReactNode }) {
  const { s } = useUi();
  return <Text style={s.previewLabel}>{children}</Text>;
}

export function PreviewMessage({ children }: { children: React.ReactNode }) {
  const { s } = useUi();
  return <Text style={s.previewMessage}>{children}</Text>;
}

/* ───────────────────────── forms ───────────────────────── */

/** Label (mono caps) + input. Pass `multiline` for the textarea look. All TextInput props work. */
export function Field({ label, style, onFocus, onBlur, ...rest }: TextInputProps & { label?: string }) {
  const { c, s } = useUi();
  const [focused, setFocused] = useState(false);
  return (
    <View style={s.field}>
      {label ? <Text style={s.fieldLabel}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={c.muted}
        selectionColor={c.primary}
        {...rest}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        style={[s.input, rest.multiline && s.textarea, focused && s.inputFocus, style]}
      />
    </View>
  );
}

/** Stand-alone mono caption above a group of choices (the template's .field__label). */
export function FieldLabel({ children }: { children: React.ReactNode }) {
  const { s } = useUi();
  return <Text style={s.fieldLabel}>{children}</Text>;
}

/** Row of equal-width options (tone, length, relationship). Selected = ink background. */
export function Choices({ options, value, onChange, capitalize }: { options: string[]; value: string; onChange: (v: string) => void; capitalize?: boolean }) {
  const { s } = useUi();
  return (
    <View style={s.choiceGroup}>
      {options.map((o) => {
        const on = o === value;
        return (
          <Pressable key={o} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(o)} style={[s.choice, on && s.choiceOn]}>
            <Text style={[s.choiceText, on && s.choiceTextOn, capitalize && { textTransform: 'capitalize' }]}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ───────────────────────── toggles ───────────────────────── */

export function Switch({ value, onValueChange, label }: { value: boolean; onValueChange: (v: boolean) => void; label?: string }) {
  const { c, s } = useUi();
  const [x] = useState(() => new Animated.Value(value ? 1 : 0));
  React.useEffect(() => {
    Animated.timing(x, { toValue: value ? 1 : 0, duration: 250, useNativeDriver: true }).start();
  }, [value, x]);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      hitSlop={8}
      onPress={() => onValueChange(!value)}
      style={[s.switch, { backgroundColor: value ? c.text : c.border }]}>
      <Animated.View style={[s.thumb, { transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, 16] }) }] }]} />
    </Pressable>
  );
}

/** Bordered list of <ToggleRow>s; dividers are added between rows automatically. */
export function ToggleList({ children }: { children: React.ReactNode }) {
  const { s } = useUi();
  return (
    <View style={s.toggleList}>
      {Children.toArray(children).map((child, i) => (
        <View key={i} style={i > 0 ? s.toggleRowBorder : undefined}>{child}</View>
      ))}
    </View>
  );
}

export function ToggleRow({ title, description, value, onValueChange }: { title: string; description?: string; value: boolean; onValueChange: (v: boolean) => void }) {
  const { s } = useUi();
  return (
    <View style={s.toggleRow}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={s.toggleTitle}>{title}</Text>
        {description ? <Muted style={{ fontSize: 12 }}>{description}</Muted> : null}
      </View>
      <Switch value={value} onValueChange={onValueChange} label={title} />
    </View>
  );
}
