<<<<<<< HEAD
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
=======
import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import AuthScreen from '@/components/auth-screen';
import { api, getToken, setToken } from '@/lib/api';

const COLORS = {
  background: '#F5F6FA',
  surface: '#FFFFFF',
  primary: '#5146E5',
  text: '#191B2A',
  muted: '#777B90',
  border: '#E8E9F0',
  green: '#16865B',
};

// UI label -> API enum value
const TONE_TO_API: Record<string, string> = { Professional: 'professional', Natural: 'natural', Casual: 'friendly' };

type Tab = 'Home' | 'Personalize' | 'Contacts' | 'Activity';

export default function HomeScreen() {
  const [tab, setTab] = useState<Tab>('Home');
  const [autoReply, setAutoReply] = useState(false);
  const [emojis, setEmojis] = useState(true);
  const [slang, setSlang] = useState(true);
  const [tone, setTone] = useState('Natural');
  const [length, setLength] = useState('Balanced');
  const [saved, setSaved] = useState(false);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [server, setServer] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getToken().then((t) => setAuthed(!!t));
  }, []);

  useEffect(() => {
    if (!authed) return;
    api('/api/settings')
      .then((r) => {
        if (r.status === 401) {
          setToken(null);
          setAuthed(false);
          throw new Error('signed out');
        }
        return r.json();
      })
      .then(({ settings: s }) => {
        setServer(s);
        setAutoReply(s.autoReplyEnabled);
        setEmojis(s.emojiLevel !== 'none');
        setSlang(s.useSlang);
        setTone(Object.keys(TONE_TO_API).find((k) => TONE_TO_API[k] === s.tone) ?? 'Natural');
        setLength(s.messageLength[0].toUpperCase() + s.messageLength.slice(1));
      })
      .catch((e) => e.message !== 'signed out' && setError('Could not reach the server.'));
  }, [authed]);

  async function save() {
    if (!server) return setError('Settings not loaded. Is the backend running?');
    setError('');
    try {
      const res = await api('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({
          ...server,
          autoReplyEnabled: autoReply,
          emojiLevel: emojis ? 'some' : 'none',
          useSlang: slang,
          useAbbreviations: slang,
          tone: TONE_TO_API[tone],
          messageLength: length.toLowerCase(),
        }),
      });
      if (!res.ok) throw new Error();
      setServer((await res.json()).settings);
      setSaved(true);
    } catch {
      setError('Could not save. Is the backend running?');
    }
  }

  const tones = ['Professional', 'Natural', 'Casual'];
  const lengths = ['Short', 'Balanced', 'Detailed'];

  function chooseTab(nextTab: Tab) {
    setTab(nextTab);
    setSaved(false);
  }

  function renderHome() {
    return (
      <>
        <View style={styles.welcome}>
          <Text style={styles.eyebrow}>YOUR PERSONAL AI</Text>
          <Text style={styles.heading}>Your messages,</Text>
          <Text style={[styles.heading, { color: COLORS.primary }]}>
            your personality.
          </Text>
          <Text style={styles.subtitle}>
            An assistant that learns how you communicate.
          </Text>
        </View>

        <View style={styles.statusCard}>
          <View style={styles.statusTop}>
            <View style={styles.statusIcon}>
              <Text style={{ fontSize: 23 }}>✦</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>AI assistant</Text>
              <Text style={styles.muted}>Personal messaging mode</Text>
            </View>
            <View style={styles.pausedBadge}>
              <Text style={styles.pausedText}>
                {autoReply ? 'DEMO ON' : 'PAUSED'}
              </Text>
            </View>
          </View>

          <Text style={styles.statusDescription}>
            {autoReply
              ? 'Demo enabled. No messages are being sent.'
              : 'You are in control. Automatic replies are off.'}
          </Text>

          <View style={styles.separator} />

          <View style={styles.rowBetween}>
            <Text style={styles.bodyStrong}>Automatic replies</Text>
            <Switch
              value={autoReply}
              onValueChange={setAutoReply}
              trackColor={{ false: '#D9DBE7', true: '#A7A0FF' }}
              thumbColor={autoReply ? COLORS.primary : '#FFFFFF'}
            />
          </View>
          <Text style={styles.smallMuted}>
            Prototype switch only — WhatsApp is not connected.
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Make it sound like you</Text>
          <TouchableOpacity onPress={() => chooseTab('Personalize')}>
            <Text style={styles.link}>Customize</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.preferenceCard}
          onPress={() => chooseTab('Personalize')}
        >
          <View style={styles.preferenceIcon}>
            <Text style={styles.preferenceEmoji}>💬</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.bodyStrong}>Reply style</Text>
            <Text style={styles.muted}>
              {tone} · {length} messages
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.preferenceCard}
          onPress={() => chooseTab('Personalize')}
        >
          <View style={styles.preferenceIcon}>
            <Text style={styles.preferenceEmoji}>✨</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.bodyStrong}>Your expressions</Text>
            <Text style={styles.muted}>
              Emojis {emojis ? 'on' : 'off'} · Slang {slang ? 'on' : 'off'}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>A little more you, every day.</Text>
          <Text style={styles.tipText}>
            Adjust your preferences anytime. Your settings stay under your
            control.
          </Text>
        </View>
      </>
    );
  }

  function renderPersonalize() {
    return (
      <>
        <Text style={styles.eyebrow}>YOUR VOICE, YOUR RULES</Text>
        <Text style={styles.pageTitle}>Personalization</Text>
        <Text style={styles.subtitle}>
          Shape how your assistant writes and responds.
        </Text>

        <Text style={styles.fieldLabel}>Reply tone</Text>
        <View style={styles.choiceGroup}>
          {tones.map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.choice, tone === item && styles.choiceSelected]}
              onPress={() => {
                setTone(item);
                setSaved(false);
              }}
            >
              <Text
                style={[
                  styles.choiceText,
                  tone === item && styles.choiceTextSelected,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.fieldLabel}>Message length</Text>
        <View style={styles.choiceGroup}>
          {lengths.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.choice,
                length === item && styles.choiceSelected,
              ]}
              onPress={() => {
                setLength(item);
                setSaved(false);
              }}
            >
              <Text
                style={[
                  styles.choiceText,
                  length === item && styles.choiceTextSelected,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.settingsCard}>
          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bodyStrong}>Use emojis</Text>
              <Text style={styles.muted}>Include your usual emojis.</Text>
            </View>
            <Switch value={emojis} onValueChange={setEmojis} />
          </View>
          <View style={styles.separator} />
          <View style={styles.settingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bodyStrong}>Use slang and abbreviations</Text>
              <Text style={styles.muted}>Keep your everyday expressions.</Text>
            </View>
            <Switch value={slang} onValueChange={setSlang} />
          </View>
        </View>

        <View style={styles.previewCard}>
          <Text style={styles.previewLabel}>STYLE PREVIEW</Text>
          <Text style={styles.previewMessage}>
            {tone === 'Professional'
              ? 'Hello! Thank you for your message. I will get back to you shortly.'
              : tone === 'Casual'
                ? slang
                  ? 'Heyyy 😄 got your message, I’ll get back to you soon!'
                  : 'Hey! Got your message, I’ll get back to you soon!'
                : emojis
                  ? 'Hey! 😊 Got your message, I’ll get back to you soon.'
                  : 'Hey! Got your message, I’ll get back to you soon.'}
          </Text>
          <Text style={styles.smallMuted}>
            Example only. No message will be sent.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={save}
        >
          <Text style={styles.primaryButtonText}>
            {saved ? 'Preferences saved ✓' : 'Save preferences'}
          </Text>
        </TouchableOpacity>
        {saved && (
          <Text style={styles.successText}>
            Saved.
          </Text>
        )}
        {error ? <Text style={[styles.successText, { color: '#C0392B' }]}>{error}</Text> : null}
      </>
    );
  }

  function renderOtherTab() {
    const isContacts = tab === 'Contacts';
    const isActivity = tab === 'Activity';

    return (
      <>
        <Text style={styles.eyebrow}>VELOCEQIVRA</Text>
        <Text style={styles.pageTitle}>
          {isContacts ? 'Your contacts' : isActivity ? 'Activity' : 'Settings'}
        </Text>
        <Text style={styles.subtitle}>
          {isContacts
            ? 'Contact-specific controls will live here.'
            : isActivity
              ? 'Review assistant actions and changes.'
              : 'Manage your assistant preferences.'}
        </Text>

        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>
            {isContacts ? '♧' : isActivity ? '◷' : '⚙'}
          </Text>
          <Text style={styles.cardTitle}>
            {isContacts
              ? 'No contacts configured'
              : isActivity
                ? 'Nothing to show yet'
                : 'More controls coming soon'}
          </Text>
          <Text style={[styles.muted, { textAlign: 'center', lineHeight: 21 }]}>
            {isContacts
              ? 'Later, you will be able to pause replies or customize your AI for individual people.'
              : isActivity
                ? 'Your activity history will appear here once the real assistant is connected.'
                : 'Subscription, privacy, and connection settings will be added in future stages.'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => chooseTab('Personalize')}
        >
          <Text style={styles.primaryButtonText}>Personalize assistant</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: COLORS.muted }]}
          onPress={() => {
            setToken(null);
            setAuthed(false);
          }}
        >
          <Text style={styles.primaryButtonText}>Sign out</Text>
        </TouchableOpacity>
      </>
    );
  }

  if (authed === null) return null;
  if (!authed) return <AuthScreen onDone={() => setAuthed(true)} />;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>V</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.brand}>VeloceQivra</Text>
          <Text style={styles.brandSubtitle}>AI MESSAGING ASSISTANT</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>VQ</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {tab === 'Home'
          ? renderHome()
          : tab === 'Personalize'
            ? renderPersonalize()
            : renderOtherTab()}
      </ScrollView>

      <View style={styles.tabBar}>
        {(
          [
            ['Home', '⌂'],
            ['Personalize', '✧'],
            ['Contacts', '♧'],
            ['Activity', '◷'],
          ] as [Tab, string][]
        ).map(([item, symbol]) => (
          <TouchableOpacity
            key={item}
            style={styles.tabItem}
            onPress={() => chooseTab(item)}
          >
            <Text
              style={[
                styles.tabSymbol,
                tab === item && styles.activeTabSymbol,
              ]}
            >
              {symbol}
            </Text>
            <Text
              style={[
                styles.tabLabel,
                tab === item && styles.activeTabLabel,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 13,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 11,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
  },
  brand: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  brandSubtitle: {
    marginTop: 3,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.muted,
  },
  avatar: {
    width: 37,
    height: 37,
    borderRadius: 20,
    backgroundColor: '#EEEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 12,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 28,
  },
  welcome: {
    paddingTop: 12,
    paddingBottom: 22,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.primary,
    marginBottom: 10,
  },
  heading: {
    fontSize: 29,
    lineHeight: 36,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.8,
  },
  pageTitle: {
    fontSize: 29,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.7,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 9,
    marginBottom: 20,
  },
  statusCard: {
    padding: 17,
    borderRadius: 21,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 25,
  },
  statusTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  statusIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#EEEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },
  muted: {
    color: COLORS.muted,
    fontSize: 12,
  },
  pausedBadge: {
    backgroundColor: '#FFF2D9',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },
  pausedText: {
    color: '#946200',
    fontSize: 9,
    fontWeight: '800',
  },
  statusDescription: {
    color: '#55596D',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 15,
    marginBottom: 13,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bodyStrong: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  smallMuted: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 13,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  link: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  preferenceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  preferenceIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#F0EEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  preferenceEmoji: {
    fontSize: 19,
  },
  chevron: {
    fontSize: 26,
    color: COLORS.muted,
  },
  tipCard: {
    marginTop: 10,
    padding: 17,
    borderRadius: 17,
    backgroundColor: '#EDEBFF',
  },
  tipTitle: {
    color: '#3730A3',
    fontWeight: '800',
    fontSize: 13,
    marginBottom: 7,
  },
  tipText: {
    color: '#5147A0',
    fontSize: 12,
    lineHeight: 19,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 20,
    marginBottom: 11,
  },
  choiceGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  choice: {
    flex: 1,
    minHeight: 43,
    paddingHorizontal: 5,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  choiceSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  choiceText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#55596D',
  },
  choiceTextSelected: {
    color: '#FFFFFF',
  },
  settingsCard: {
    marginTop: 22,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 5,
  },
  previewCard: {
    marginTop: 18,
    backgroundColor: '#EEEAFE',
    padding: 17,
    borderRadius: 17,
  },
  previewLabel: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 12,
  },
  previewMessage: {
    color: '#29234F',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 10,
  },
  primaryButton: {
    marginTop: 19,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  successText: {
    textAlign: 'center',
    color: COLORS.green,
    fontSize: 12,
    marginTop: 10,
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 25,
    marginTop: 20,
    gap: 12,
  },
  emptyIcon: {
    fontSize: 36,
    color: COLORS.primary,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    paddingBottom: 7,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 3,
  },
  tabSymbol: {
    fontSize: 21,
    color: '#9699AA',
  },
  activeTabSymbol: {
    color: COLORS.primary,
  },
  tabLabel: {
    fontSize: 10,
    color: '#9699AA',
    fontWeight: '600',
  },
  activeTabLabel: {
    color: COLORS.primary,
    fontWeight: '800',
  },
});
>>>>>>> d285df0d4941a07ee27bd7dc1a8fdabc026dc03f
