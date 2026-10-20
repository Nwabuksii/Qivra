import React from 'react';
import { Text, View } from 'react-native';

import {
  Button, CardLabel, Card, Choices, ErrorText, Eyebrow, Field, FieldLabel, LinkBtn, Muted, PageBody,
  PageTitle, SectionTitle,
} from '@/components/vq/ui';
import { RELATIONSHIPS, type AppData } from '@/lib/app-data';
import { FONTS, useTheme } from '@/lib/theme';

export default function ContactsTab({ data }: { data: AppData }) {
  const { c } = useTheme();
  const { contacts, newName, setNewName, newRel, setNewRel, newNote, setNewNote, contactError, addContact, removeContact } = data;

  return (
    <>
      <Eyebrow>Your people</Eyebrow>
      <PageTitle>Contacts</PageTitle>
      <PageBody>Tell the assistant who you are writing to, so replies suit the relationship.</PageBody>

      <Card variant="form">
        <CardLabel>Add a contact</CardLabel>
        <Field label="Name" placeholder="e.g. Tunde" maxLength={60} value={newName} onChangeText={setNewName} />
        <FieldLabel>Relationship</FieldLabel>
        <Choices options={RELATIONSHIPS} value={newRel} onChange={setNewRel} capitalize />
        <Field
          label="Note (optional)"
          placeholder="e.g. We joke a lot. Keep it short."
          multiline
          maxLength={200}
          style={{ minHeight: 68 }}
          value={newNote}
          onChangeText={setNewNote}
        />
        <Button title="Add contact" full disabled={!newName.trim()} onPress={addContact} />
        {contactError ? <ErrorText>{contactError}</ErrorText> : null}
      </Card>

      {contacts.length ? (
        <View style={{ marginTop: 28 }}>
          <SectionTitle>Your contacts</SectionTitle>
          <View style={{ borderTopWidth: 1, borderTopColor: c.border }}>
            {contacts.map((p) => (
              <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.border }}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ fontFamily: FONTS.sansSemiBold, fontSize: 13, color: c.text, marginBottom: 2 }}>{p.name}</Text>
                  <Muted style={{ fontSize: 12 }}>
                    <Text style={{ textTransform: 'capitalize' }}>{p.relationship}</Text>
                    {p.note ? ` · ${p.note}` : ''}
                  </Muted>
                </View>
                <LinkBtn onPress={() => removeContact(p.id)}>Remove</LinkBtn>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <Muted style={{ marginTop: 28 }}>No contacts yet. Add one to make replies more personal.</Muted>
      )}
    </>
  );
}
