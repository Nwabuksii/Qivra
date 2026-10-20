import React, { useState } from 'react';
import { ScrollView, StatusBar, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Logo from '@/components/logo';
import { FadeIn } from '@/components/vq/chrome';
import { Button, Choices, ErrorText, Eyebrow, FieldLabel, ToggleList, ToggleRow } from '@/components/vq/ui';
import { api } from '@/lib/api';
import { FONTS, useTheme } from '@/lib/theme';

const TONES = [
  { label: 'Professional', value: 'professional' },
  { label: 'Natural', value: 'natural' },
  { label: 'Casual', value: 'friendly' },
];
const LENGTHS = [
  { label: 'Short', value: 'short' },
  { label: 'Balanced', value: 'balanced' },
  { label: 'Detailed', value: 'detailed' },
];

const HOW_IT_WORKS = [
  ['Paste a message', 'Copy a message you received into the Drafts tab.'],
  ['Get a reply in your style', 'The assistant writes a draft that sounds like you, using your preferences.'],
  ['You stay in control', 'Edit, approve or reject every draft. Nothing is ever sent automatically.'],
  ['It learns, with your say-so', 'When you edit a draft, you can choose to save what it learned. You can remove it any time.'],
];

const PRIVACY = [
  'Messages you paste are sent to an AI service to write drafts.',
  'We store your drafts, style preferences and the preferences you choose to save.',
  'You decide what is remembered. Nothing is sent to anyone on your behalf.',
];

export default function Onboarding({ onDone }: { onDone: () => void }) {
  const { c, dark } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const [tone, setTone] = useState('natural');
  const [length, setLength] = useState('balanced');
  const [emojis, setEmojis] = useState(true);
  const [slang, setSlang] = useState(true);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function finish() {
    setBusy(true);
    setError('');
    try {
      const res = await api('/api/onboarding', {
        method: 'POST',
        body: JSON.stringify({
          consent: true,
          settings: { tone, messageLength: length, emojiLevel: emojis ? 'some' : 'none', useSlang: slang, useAbbreviations: slang },
        }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? 'Something went wrong');
      onDone();
    } catch (e) {
      setError(e instanceof Error && e.message !== 'Failed to fetch' ? e.message : 'Could not reach the server.');
    } finally {
      setBusy(false);
    }
  }

  // Template: clamp(1.8rem, 7.5vw, 2.2rem), line-height 1.05, -0.02em
  const titleSize = Math.min(35.2, Math.max(28.8, width * 0.075));
  const title = (text: string) => (
    <Text style={{ fontFamily: FONTS.serif, fontSize: titleSize, lineHeight: titleSize * 1.05, letterSpacing: -0.02 * titleSize, color: c.text, marginBottom: 14 }}>{text}</Text>
  );
  const bodyText = (text: string) => (
    <Text style={{ fontFamily: FONTS.sans, fontSize: 13.5, lineHeight: 21.6, color: c.sub, marginBottom: 24 }}>{text}</Text>
  );
  // card-list: hairline on top, each card has a hairline underneath
  const cardList = (children: React.ReactNode) => <View style={{ borderTopWidth: 1, borderTopColor: c.border, marginBottom: 8 }}>{children}</View>;
  const cardBase = { paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: c.border } as const;
  const cardTitle = { fontFamily: FONTS.sansSemiBold, fontSize: 13, letterSpacing: 0.13, color: c.text, marginBottom: 3 } as const;
  const cardText = { fontFamily: FONTS.sans, fontSize: 13, lineHeight: 20.15, color: c.sub } as const;

  const toneLabel = TONES.find((t) => t.value === tone)?.label ?? 'Natural';
  const lengthLabel = LENGTHS.find((l) => l.value === length)?.label ?? 'Balanced';

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />

      {/* top bar: logo, name, step counter */}
      <View style={{ height: 58 + insets.top, paddingTop: insets.top, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: c.border }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Logo size={28} />
          <Text style={{ fontFamily: FONTS.serif, fontSize: 21, lineHeight: 24, letterSpacing: 0.1, color: c.text }}>VeloceQivra</Text>
        </View>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 9.5, letterSpacing: 1.52, color: c.muted }}>{step + 1} / 3</Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 24, paddingHorizontal: 20, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <FadeIn key={step}>
          <View style={{ flexDirection: 'row', gap: 5, marginBottom: 32 }}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={{ flex: 1, height: 2, backgroundColor: i <= step ? c.text : c.border }} />
            ))}
          </View>

          {step === 0 && (
            <>
              <Eyebrow>Step 01 — How it works</Eyebrow>
              {title('A quiet assistant for your messages.')}
              {cardList(
                HOW_IT_WORKS.map(([t, d], i) => (
                  <View key={t} style={[cardBase, { flexDirection: 'row', gap: 10 }]}>
                    <Text style={{ width: 36, fontFamily: FONTS.mono, fontSize: 9.5, letterSpacing: 1.14, color: c.muted, paddingTop: 3 }}>{String(i + 1).padStart(2, '0')}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={cardTitle}>{t}</Text>
                      <Text style={cardText}>{d}</Text>
                    </View>
                  </View>
                )),
              )}
            </>
          )}

          {step === 1 && (
            <>
              <Eyebrow>Step 02 — Your voice</Eyebrow>
              {title('Make it sound like you.')}
              {bodyText('Pick a starting point. You can change all of this later in Style.')}
              <FieldLabel>Reply tone</FieldLabel>
              <Choices options={TONES.map((t) => t.label)} value={toneLabel} onChange={(l) => setTone(TONES.find((t) => t.label === l)?.value ?? 'natural')} />
              <FieldLabel>Message length</FieldLabel>
              <Choices options={LENGTHS.map((l) => l.label)} value={lengthLabel} onChange={(l) => setLength(LENGTHS.find((x) => x.label === l)?.value ?? 'balanced')} />
              <ToggleList>
                <ToggleRow title="Use emojis" description="Include your usual emojis." value={emojis} onValueChange={setEmojis} />
                <ToggleRow title="Use slang and abbreviations" description="Keep your everyday expressions." value={slang} onValueChange={setSlang} />
              </ToggleList>
            </>
          )}

          {step === 2 && (
            <>
              <Eyebrow>Step 03 — Your privacy</Eyebrow>
              {title('Nothing leaves without you.')}
              {cardList(PRIVACY.map((p) => <View key={p} style={cardBase}><Text style={cardText}>{p}</Text></View>))}
              <View style={{ marginTop: 24, borderTopWidth: 1, borderTopColor: c.border, paddingTop: 2 }}>
                <ToggleRow title="I understand and agree" description="You can change your mind any time." value={consent} onValueChange={setConsent} />
              </View>
            </>
          )}

          {error ? <ErrorText>{error}</ErrorText> : null}
        </FadeIn>
      </ScrollView>

      {/* footer: Back / Next / Get started */}
      <View style={{ flexDirection: 'row', gap: 10, paddingTop: 14, paddingHorizontal: 20, paddingBottom: Math.max(14, insets.bottom), borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.background }}>
        {step > 0 ? <Button title="Back" variant="outline" style={{ flex: 1, paddingVertical: 13, paddingHorizontal: 16 }} onPress={() => setStep(step - 1)} /> : null}
        {step < 2 ? (
          <Button title="Next" style={{ flex: 1, paddingVertical: 13, paddingHorizontal: 16 }} onPress={() => setStep(step + 1)} />
        ) : (
          <Button title={busy ? 'Saving…' : 'Get started'} disabled={!consent || busy} style={{ flex: 1, paddingVertical: 13, paddingHorizontal: 16 }} onPress={finish} />
        )}
      </View>
    </View>
  );
}
