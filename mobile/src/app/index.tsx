import React, { useState } from 'react';
import { Linking, ScrollView, View } from 'react-native';

import AuthScreen from '@/components/auth-screen';
import Onboarding from '@/components/onboarding';
import ContactsTab from '@/components/tabs/contacts';
import DraftsTab from '@/components/tabs/drafts';
import HomeTab from '@/components/tabs/home';
import PersonalizeTab from '@/components/tabs/personalize';
import { AppBar, FadeIn, TabBar, type Tab } from '@/components/vq/chrome';
import { ErrorText } from '@/components/vq/ui';
import { API, setToken } from '@/lib/api';
import { useAppData } from '@/lib/app-data';
import { useTheme } from '@/lib/theme';

/** App shell: sign-in and onboarding gates, then the template's app bar, page, and tab bar. */
export default function HomeScreen() {
  const { c } = useTheme();
  const data = useAppData();
  const { authed, setAuthed, onboarded, setOnboarded, error, setSaved } = data;
  const [tab, setTab] = useState<Tab>('Home');

  function chooseTab(next: Tab) {
    setTab(next);
    setSaved(false);
  }

  if (authed === null) return null;
  if (!authed) return <AuthScreen onDone={() => setAuthed(true)} />;
  if (onboarded === null) {
    return <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: c.background }}>{error ? <ErrorText>{error}</ErrorText> : null}</View>;
  }
  if (!onboarded) return <Onboarding onDone={() => setOnboarded(true)} />;

  const page = tab === 'Home' ? (
    <HomeTab data={data} go={chooseTab} />
  ) : tab === 'Personalize' ? (
    <PersonalizeTab data={data} />
  ) : tab === 'Drafts' ? (
    <DraftsTab data={data} />
  ) : (
    <ContactsTab data={data} />
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <AppBar
        onHome={() => chooseTab('Home')}
        onPrivacy={() => Linking.openURL(`${API}/privacy`)}
        onTerms={() => Linking.openURL(`${API}/terms`)}
        onSignOut={() => {
          setToken(null);
          setAuthed(false);
        }}
      />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: 24, paddingHorizontal: 20, paddingBottom: 28 }}
        showsVerticalScrollIndicator={false}>
        <FadeIn key={tab}>{page}</FadeIn>
      </ScrollView>
      <TabBar tab={tab} onChange={chooseTab} />
    </View>
  );
}
