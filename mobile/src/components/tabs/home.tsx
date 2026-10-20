import React from 'react';
import { Linking, Text, View } from 'react-native';

import type { Tab } from '@/components/vq/chrome';
import {
  Button, Card, CardDesc, DividerLine, Em, ErrorText, Eyebrow, LinkBtn, LinkText, ListCard, Muted,
  PageBody, PageTitle, SectionHead, StatusCardTop, Switch, TipCard,
} from '@/components/vq/ui';
import { API } from '@/lib/api';
import { type AppData } from '@/lib/app-data';
import { FONTS, useTheme } from '@/lib/theme';

export default function HomeTab({ data, go }: { data: AppData; go: (t: Tab) => void }) {
  const { c } = useTheme();
  const { autoReply, setAutoReply, emojis, slang, tone, length, confirmDelete, setConfirmDelete, deleteAccount, error } = data;

  return (
    <>
      <Eyebrow>Your personal AI</Eyebrow>
      <PageTitle>
        Your messages,{'\n'}
        <Em>your personality.</Em>
      </PageTitle>
      <PageBody>An assistant that learns how you communicate.</PageBody>

      <Card variant="status">
        <StatusCardTop
          title="AI assistant"
          subtitle="Personal messaging mode"
          badge={autoReply ? 'Demo on' : 'Paused'}
          badgeAccent={autoReply}
        />
        <CardDesc>{autoReply ? 'Demo enabled. No messages are being sent.' : 'You are in control. Automatic replies are off.'}</CardDesc>
        <DividerLine />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
          <Text style={{ fontFamily: FONTS.sansSemiBold, fontSize: 13, color: c.text }}>Automatic replies</Text>
          <Switch value={autoReply} onValueChange={setAutoReply} label="Automatic replies" />
        </View>
        <Muted small style={{ marginTop: 10 }}>Prototype switch only — WhatsApp is not connected.</Muted>
      </Card>

      <SectionHead title="Make it sound like you" right={<LinkText onPress={() => go('Personalize')}>Customize →</LinkText>} />

      <ListCard icon="💬" title="Reply style" subtitle={`${tone} · ${length} messages`} onPress={() => go('Personalize')} />
      <ListCard icon="✨" title="Your expressions" subtitle={`Emojis ${emojis ? 'on' : 'off'} · Slang ${slang ? 'on' : 'off'}`} onPress={() => go('Personalize')} />

      <TipCard title="A little more you, every day.">Adjust your preferences anytime. Your settings stay under your control.</TipCard>

      {/* foot actions: hairline, then delete account (two taps) and privacy policy */}
      <View style={{ marginTop: 40, paddingTop: 24, borderTopWidth: 1, borderTopColor: c.border, alignItems: 'flex-start', gap: 14 }}>
        {confirmDelete ? (
          <>
            <Muted small>This will permanently delete your account, contacts, drafts and preferences.</Muted>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <Button title="Yes, delete everything" variant="danger" onPress={deleteAccount} />
              <Button title="Cancel" variant="ghost" onPress={() => setConfirmDelete(false)} />
            </View>
          </>
        ) : (
          <LinkBtn danger onPress={() => setConfirmDelete(true)}>Delete account</LinkBtn>
        )}
        <LinkBtn onPress={() => Linking.openURL(`${API}/privacy`)}>Privacy policy</LinkBtn>
        <LinkBtn onPress={() => Linking.openURL(`${API}/terms`)}>Terms of service</LinkBtn>
        {error ? <ErrorText>{error}</ErrorText> : null}
      </View>
    </>
  );
}
