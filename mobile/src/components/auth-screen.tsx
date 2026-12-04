import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import { ScrollView, StatusBar, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Logo from '@/components/logo';
import { FadeIn } from '@/components/vq/chrome';
import { Button, ErrorText, Eyebrow, Field } from '@/components/vq/ui';
import { api, setToken } from '@/lib/api';
import { FONTS, useTheme } from '@/lib/theme';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_WEB_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

export default function AuthScreen({ onDone }: { onDone: () => void }) {
  const { c, dark } = useTheme();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // The hook throws without a client id, so use a placeholder and disable the button instead.
  const [, response, promptGoogle] = Google.useIdTokenAuthRequest({
    webClientId: GOOGLE_WEB_ID ?? 'unset',
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? 'unset',
  });

  async function submit(path: string, body: object) {
    setBusy(true);
    setError('');
    try {
      const res = await api(path, { method: 'POST', body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong');
      return data;
    } catch (e) {
      setError(e instanceof Error && e.message !== 'Failed to fetch' ? e.message : 'Could not reach the server.');
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function finish(data: { token?: string } | null) {
    if (!data?.token) return;
    await setToken(data.token);
    onDone();
  }

  useEffect(() => {
    if (response?.type === 'success') submit('/api/auth/google', { idToken: response.params.id_token }).then(finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [response]);

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingTop: 32 + insets.top, paddingBottom: 32 + insets.bottom, paddingHorizontal: 24 }}>
        <FadeIn key={step}>
          <View style={{ width: '100%', maxWidth: 340, alignSelf: 'center' }}>
            <View style={{ width: 48, height: 32, justifyContent: 'center', marginBottom: 32 }}>
              <Logo size={48} />
            </View>

            {step === 'email' ? (
              <>
                <Eyebrow>Welcome</Eyebrow>
                <Text style={[title, { color: c.text }]}>Sign in.</Text>
                <Text style={[body, { color: c.sub }]}>An assistant that writes in your voice. You stay in control.</Text>
                <Field
                  label="Email"
                  placeholder="you@example.com"
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />
                <Button
                  title="Continue"
                  full
                  disabled={busy || !email}
                  onPress={async () => { if (await submit('/api/auth/email/start', { email })) setStep('code'); }}
                />
                <View style={{ marginVertical: 20, justifyContent: 'center' }}>
                  <View style={{ position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: c.border }} />
                  <Text style={{ alignSelf: 'center', backgroundColor: c.background, paddingHorizontal: 12, fontFamily: FONTS.mono, fontSize: 9.5, letterSpacing: 1.9, textTransform: 'uppercase', color: c.muted }}>or</Text>
                </View>
                <Button title="Continue with Google" variant="outline" full disabled={busy || !GOOGLE_WEB_ID} onPress={() => promptGoogle()} />
              </>
            ) : (
              <>
                <Eyebrow>Check your email</Eyebrow>
                <Text style={[title, { color: c.text }]}>Verify.</Text>
                <Text style={[body, { color: c.sub }]}>
                  We sent a 6-digit code to <Text style={{ fontFamily: FONTS.sansMedium, color: c.text }}>{email}</Text>.
                </Text>
                <Field label="6-digit code" placeholder="000000" keyboardType="number-pad" maxLength={6} value={code} onChangeText={setCode} />
                <Button
                  title="Verify and continue"
                  full
                  disabled={busy || code.length !== 6}
                  onPress={async () => finish(await submit('/api/auth/email/verify', { email, code }))}
                />
                <Button
                  title="Use a different email"
                  variant="ghost"
                  full
                  style={{ marginTop: 4 }}
                  onPress={() => { setStep('email'); setCode(''); setError(''); }}
                />
              </>
            )}
            {error ? <ErrorText>{error}</ErrorText> : null}
          </View>
        </FadeIn>
      </ScrollView>
    </View>
  );
}

// Template: .auth__title (42px serif, line-height 1, -0.02em) and .auth__body (14px, 1.6, max 36ch)
const title = { fontFamily: FONTS.serif, fontSize: 42, lineHeight: 44, letterSpacing: -0.84, marginBottom: 14 } as const;
const body = { fontFamily: FONTS.sans, fontSize: 14, lineHeight: 22.4, marginBottom: 28, maxWidth: 280 } as const;
