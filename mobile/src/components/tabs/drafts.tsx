import React, { useState } from 'react';
import { Pressable, Share, Text, TextInput, View } from 'react-native';

import {
  Button, Card, CardLabel, ErrorText, Eyebrow, Field, FieldLabel, LinkBtn, Muted, PageBody, PageTitle,
  SectionTitle, useUi,
} from '@/components/vq/ui';
import { type AppData } from '@/lib/app-data';
import { FONTS } from '@/lib/theme';

/** The template's .draft-card__edit textarea (13px, paper background, ink border on focus). */
function DraftInput({ value, onChangeText }: { value: string; onChangeText: (t: string) => void }) {
  const { c } = useUi();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      multiline
      value={value}
      onChangeText={onChangeText}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      selectionColor={c.primary}
      style={{
        minHeight: 86, marginTop: 4, paddingVertical: 12, paddingHorizontal: 14, textAlignVertical: 'top',
        fontFamily: FONTS.sans, fontSize: 13, lineHeight: 20.15, color: c.text, backgroundColor: c.background,
        borderWidth: 1, borderColor: focused ? c.text : c.border, borderRadius: 2,
      }}
    />
  );
}

const actionBtn = { flex: 1, minHeight: 42, paddingVertical: 12, paddingHorizontal: 14 } as const;

export default function DraftsTab({ data }: { data: AppData }) {
  const { c, s } = useUi();
  const {
    incoming, setIncoming, drafts, edits, setEdits, draftError, proposals, setProposals, learnDone, drafting,
    contacts, contactId, setContactId, proposeNote, saveNote, dismissProposal, generateDraft, decide,
  } = data;

  const label = { fontFamily: FONTS.mono, fontSize: 9, letterSpacing: 1.62, textTransform: 'uppercase', color: c.muted, marginBottom: 8 } as const;
  const people = [{ id: null as string | null, name: 'Anyone' }, ...contacts];

  return (
    <>
      <Eyebrow>Review before anything is sent</Eyebrow>
      <PageTitle>Drafts</PageTitle>
      <PageBody>Paste a message, get a reply in your style, then edit and approve or reject it. Nothing is sent.</PageBody>

      <Card variant="form">
        <CardLabel>New draft</CardLabel>
        {contacts.length ? (
          <>
            <FieldLabel>Who is it from?</FieldLabel>
            <View style={s.choiceGroup}>
              {people.map((p) => {
                const on = contactId === p.id;
                return (
                  <Pressable key={p.id ?? 'anyone'} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setContactId(p.id)} style={[s.choice, on && s.choiceOn]}>
                    <Text style={[s.choiceText, on && s.choiceTextOn]}>{p.name}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}
        <Field label="Their message" placeholder="Paste a message you received…" multiline style={{ minHeight: 89 }} value={incoming} onChangeText={setIncoming} />
        <Button title={drafting ? 'Writing…' : 'Generate draft'} full disabled={drafting || !incoming.trim()} onPress={generateDraft} />
        {draftError ? <ErrorText>{draftError}</ErrorText> : null}
      </Card>

      {drafts.length ? (
        <View style={{ marginTop: 28 }}>
          <SectionTitle>Recent drafts</SectionTitle>
          <View style={{ borderTopWidth: 1, borderTopColor: c.border }}>
            {drafts.map((d, i) => {
              const contact = d.contactId ? contacts.find((p) => p.id === d.contactId) : null;
              const pending = d.status === 'pending';
              const final = d.finalText ?? d.generated;
              const canLearn = d.status === 'approved' && d.finalText && d.finalText !== d.generated && !learnDone[d.id];
              return (
                <View key={d.id} style={{ paddingTop: i === 0 ? 0 : 22, paddingBottom: 22, borderBottomWidth: 1, borderBottomColor: c.border }}>
                  {contact ? <Text style={[label, { color: c.primary, marginBottom: 12 }]}>For {contact.name}</Text> : null}
                  <Text style={label}>They said</Text>
                  <Text style={{ fontFamily: FONTS.sans, fontSize: 13, lineHeight: 20.15, color: c.sub, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: c.border }}>{d.incoming}</Text>
                  <Text style={[label, { marginTop: 18 }]}>{pending ? 'Your reply (editable)' : d.status === 'approved' ? 'Approved' : 'Rejected'}</Text>

                  {pending ? (
                    <>
                      <DraftInput value={edits[d.id] ?? d.generated} onChangeText={(t) => setEdits((e) => ({ ...e, [d.id]: t }))} />
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                        <Button title="Approve" style={actionBtn} onPress={() => decide(d, 'approved')} />
                        <Button title="Reject" variant="outline" style={actionBtn} onPress={() => decide(d, 'rejected')} />
                      </View>
                    </>
                  ) : (
                    <>
                      <Text style={{ fontFamily: FONTS.serif, fontSize: 17, lineHeight: 23.8, color: c.text, marginTop: 4 }}>{final}</Text>
                      {d.status === 'approved' ? (
                        <View style={{ marginTop: 12, alignItems: 'flex-start' }}>
                          <LinkBtn onPress={() => Share.share({ message: final })}>Share reply (pick WhatsApp)</LinkBtn>
                        </View>
                      ) : null}
                      {canLearn ? (
                        proposals[d.id] !== undefined ? (
                          <View style={{ marginTop: 18 }}>
                            <Text style={label}>Preference to remember (editable)</Text>
                            <DraftInput value={proposals[d.id]} onChangeText={(t) => setProposals((p) => ({ ...p, [d.id]: t }))} />
                            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                              <Button title="Remember" style={actionBtn} onPress={() => saveNote(d)} />
                              <Button title="Dismiss" variant="outline" style={actionBtn} onPress={() => dismissProposal(d)} />
                            </View>
                          </View>
                        ) : (
                          <View style={{ marginTop: 12, alignItems: 'flex-start' }}>
                            <LinkBtn onPress={() => proposeNote(d)}>Learn from my edit</LinkBtn>
                          </View>
                        )
                      ) : null}
                    </>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      ) : (
        <Muted style={{ marginTop: 28 }}>No drafts yet. Paste a message above to get started.</Muted>
      )}
    </>
  );
}
