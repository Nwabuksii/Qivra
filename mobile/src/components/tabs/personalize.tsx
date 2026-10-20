import React from 'react';
import { Text, View } from 'react-native';

import {
  Button, Choices, ErrorText, Eyebrow, Field, FieldLabel, LinkBtn, Muted, PageBody, PageTitle,
  PreviewLabel, PreviewMessage, SectionTitle, SuccessText, ToggleList, ToggleRow, Card,
} from '@/components/vq/ui';
import { type AppData } from '@/lib/app-data';
import { FONTS, useTheme } from '@/lib/theme';

/** Same copy as the template's previewMessage(). */
function previewMessage(tone: string, length: string, emojis: boolean, slang: boolean) {
  const suffix = emojis ? ' 😊' : '';
  const x = slang ? '!' : '.';
  if (tone === 'Professional') {
    if (length === 'Short') return 'Thank you for your message. I will get back to you shortly.';
    if (length === 'Detailed') return 'Hello, thank you for reaching out. I have received your message and will review it carefully. I will get back to you with a full response shortly.';
    return 'Thank you for your message. I will get back to you soon.';
  }
  if (tone === 'Casual') {
    if (length === 'Short') return 'Hey, got it' + x + suffix;
    if (length === 'Detailed') return "Heyyy, thanks for the message! I saw it, I'm on it, and I'll get back to you properly soon" + x + suffix;
    return 'Hey! Got your message, will get back to you soon' + x + suffix;
  }
  if (length === 'Short') return 'Got it — will reply soon' + x + suffix;
  if (length === 'Detailed') return 'Hey, thanks for the message. I have seen it and will get back to you with a proper reply soon' + x + suffix;
  return 'Hey! Got your message, I will get back to you soon' + x + suffix;
}

export default function PersonalizeTab({ data }: { data: AppData }) {
  const { c } = useTheme();
  const {
    emojis, setEmojis, slang, setSlang, tone, setTone, length, setLength, saved, setSaved, error, notes,
    importName, setImportName, importText, setImportText, importBusy, importError, importResult,
    removeNote, importChat, save, tones, lengths,
  } = data;

  const pick = (set: (v: string) => void) => (v: string) => {
    set(v);
    setSaved(false);
  };
  const toggle = (set: (v: boolean) => void) => (v: boolean) => {
    set(v);
    setSaved(false);
  };

  return (
    <>
      <Eyebrow>Your voice, your rules</Eyebrow>
      <PageTitle>Personalization</PageTitle>
      <PageBody>Shape how your assistant writes and responds.</PageBody>

      <FieldLabel>Reply tone</FieldLabel>
      <Choices options={tones} value={tone} onChange={pick(setTone)} />

      <FieldLabel>Message length</FieldLabel>
      <Choices options={lengths} value={length} onChange={pick(setLength)} />

      <ToggleList>
        <ToggleRow title="Use emojis" description="Include your usual emojis." value={emojis} onValueChange={toggle(setEmojis)} />
        <ToggleRow title="Use slang and abbreviations" description="Keep your everyday expressions." value={slang} onValueChange={toggle(setSlang)} />
      </ToggleList>

      <Card variant="preview">
        <PreviewLabel>Style preview</PreviewLabel>
        <PreviewMessage>{previewMessage(tone, length, emojis, slang)}</PreviewMessage>
        <Muted style={{ fontSize: 11 }}>Example only. No message will be sent.</Muted>
      </Card>

      {notes.length ? (
        <View style={{ marginTop: 24 }}>
          <SectionTitle>What I&apos;ve learned from you</SectionTitle>
          <View style={{ borderTopWidth: 1, borderTopColor: c.border }}>
            {notes.map((n) => (
              <View key={n.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.border }}>
                <Text style={{ flex: 1, fontFamily: FONTS.sans, fontSize: 13, lineHeight: 19.5, color: c.sub }}>{n.text}</Text>
                <LinkBtn onPress={() => removeNote(n.id)}>Remove</LinkBtn>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View style={{ marginTop: 28 }}>
        <SectionTitle>Learn from a chat export</SectionTitle>
        <Muted style={{ marginBottom: 16 }}>
          Export a WhatsApp chat (without media), paste it below, and tell us your name in it. We only keep the style notes — never the conversation.
        </Muted>
        <Field label="Your name in the export" placeholder="e.g. Me, or your name" value={importName} onChangeText={setImportName} />
        <Field
          label="Pasted chat"
          placeholder={'12/03/2026, 09:14 - Tunde: Hi\n12/03/2026, 09:15 - Me: hey!'}
          multiline
          style={{ minHeight: 110 }}
          value={importText}
          onChangeText={setImportText}
        />
        <Button title={importBusy ? 'Analyzing…' : 'Import & learn'} full disabled={importBusy || !importText.trim() || !importName.trim()} onPress={importChat} />
        {importResult ? <SuccessText>{importResult}</SuccessText> : null}
        {importError ? <ErrorText>{importError}</ErrorText> : null}
      </View>

      <View style={{ marginTop: 32 }}>
        <Button title={saved ? 'Preferences saved ✓' : 'Save preferences'} onPress={save} />
        {error ? <ErrorText>{error}</ErrorText> : null}
      </View>
    </>
  );
}
