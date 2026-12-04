import { useEffect, useState } from 'react';

import { api, getToken, setToken } from '@/lib/api';

// UI label -> API enum value
export const TONE_TO_API: Record<string, string> = { Professional: 'professional', Natural: 'natural', Casual: 'friendly' };

export type Draft = { id: string; contactId: string | null; incoming: string; generated: string; finalText: string | null; status: 'pending' | 'approved' | 'rejected' };

export type Note = { id: string; text: string };

export type Contact = { id: string; name: string; relationship: string; note: string | null };

export const RELATIONSHIPS = ['friend', 'family', 'work', 'customer', 'other'];

/** All app data, server calls and handlers. Moved out of index.tsx unchanged so each tab can live in its own file. */
export function useAppData() {
  const [email, setEmail] = useState('');
  const [autoReply, setAutoReply] = useState(false);
  const [emojis, setEmojis] = useState(true);
  const [slang, setSlang] = useState(true);
  const [tone, setTone] = useState('Natural');
  const [length, setLength] = useState('Balanced');
  const [saved, setSaved] = useState(false);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [onboarded, setOnboarded] = useState<boolean | null>(null);
  const [server, setServer] = useState<any>(null);
  const [error, setError] = useState('');
  const [incoming, setIncoming] = useState('');
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [draftError, setDraftError] = useState('');
  const [notes, setNotes] = useState<Note[]>([]);
  const [proposals, setProposals] = useState<Record<string, string>>({});
  const [learnDone, setLearnDone] = useState<Record<string, boolean>>({});
  const [drafting, setDrafting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [contactId, setContactId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newRel, setNewRel] = useState('friend');
  const [newNote, setNewNote] = useState('');
  const [contactError, setContactError] = useState('');
  const [importName, setImportName] = useState('');
  const [importText, setImportText] = useState('');
  const [importBusy, setImportBusy] = useState(false);
  const [importError, setImportError] = useState('');
  const [importResult, setImportResult] = useState('');

  useEffect(() => {
    getToken().then((t) => setAuthed(!!t));
  }, []);

  useEffect(() => {
    if (!authed) return;
    setOnboarded(null);
    setError('');
    api('/api/me')
      .then((r) => {
        if (r.status === 401) {
          setToken(null);
          setAuthed(false);
          return null;
        }
        return r.json();
      })
      .then((me) => {
        if (!me) return;
        setEmail(me.email);
        setOnboarded(me.onboarded);
      })
      .catch(() => setError('Could not reach the server.'));
  }, [authed]);

  useEffect(() => {
    if (!authed || !onboarded) return;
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
  }, [authed, onboarded]);

  useEffect(() => {
    if (!authed) return;
    api('/api/drafts')
      .then((r) => (r.ok ? r.json() : { drafts: [] }))
      .then((d) => setDrafts(d.drafts))
      .catch(() => {});
  }, [authed]);

  useEffect(() => {
    if (!authed) return;
    api('/api/style-notes')
      .then((r) => (r.ok ? r.json() : { notes: [] }))
      .then((d) => setNotes(d.notes))
      .catch(() => {});
  }, [authed]);

  useEffect(() => {
    if (!authed) return;
    api('/api/contacts')
      .then((r) => (r.ok ? r.json() : { contacts: [] }))
      .then((d) => setContacts(d.contacts))
      .catch(() => {});
  }, [authed]);

  async function addContact() {
    setContactError('');
    const res = await api('/api/contacts', {
      method: 'POST',
      body: JSON.stringify({ name: newName, relationship: newRel, note: newNote }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (!res?.ok) return setContactError(data?.error ?? 'Could not reach the server.');
    setContacts((c) => [...c, data.contact]);
    setNewName('');
    setNewNote('');
  }

  async function removeContact(id: string) {
    const res = await api(`/api/contacts/${id}`, { method: 'DELETE' }).catch(() => null);
    if (!res?.ok) return;
    setContacts((c) => c.filter((x) => x.id !== id));
    setContactId((cur) => (cur === id ? null : cur));
  }

  async function deleteAccount() {
    const res = await api('/api/me', { method: 'DELETE' }).catch(() => null);
    if (!res?.ok) return setError('Could not delete your account. Try again.');
    setConfirmDelete(false);
    await setToken(null);
    setAuthed(false);
  }

  async function proposeNote(d: Draft) {
    setDraftError('');
    const res = await api(`/api/drafts/${d.id}/learn`, { method: 'POST' }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (!res?.ok) return setDraftError(data?.error ?? 'Could not reach the server.');
    setProposals((p) => ({ ...p, [d.id]: data.note }));
  }

  async function saveNote(d: Draft) {
    const res = await api('/api/style-notes', { method: 'POST', body: JSON.stringify({ text: proposals[d.id] }) }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (!res?.ok) return setDraftError(data?.error ?? 'Could not reach the server.');
    setNotes((n) => [...n, data.note]);
    dismissProposal(d);
  }

  function dismissProposal(d: Draft) {
    setProposals((p) => { const { [d.id]: _, ...rest } = p; return rest; });
    setLearnDone((l) => ({ ...l, [d.id]: true }));
  }

  async function removeNote(id: string) {
    const res = await api(`/api/style-notes/${id}`, { method: 'DELETE' }).catch(() => null);
    if (res?.ok) setNotes((n) => n.filter((x) => x.id !== id));
  }

  async function importChat() {
    setImportBusy(true);
    setImportError('');
    setImportResult('');
    try {
      const res = await api('/api/style-notes/import', {
        method: 'POST',
        body: JSON.stringify({ text: importText, yourName: importName }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { setToken(null); setAuthed(false); return; }
      if (!res.ok) return setImportError(data.error ?? 'Something went wrong');
      setNotes((n) => [...n, ...(data.notes ?? [])]);
      setImportText('');
      const n = data.notes?.length ?? 0;
      setImportResult(`Learned ${n} preference${n === 1 ? '' : 's'} from ${data.parsed ?? 0} of your messages.`);
    } catch {
      setImportError('Could not reach the server.');
    } finally {
      setImportBusy(false);
    }
  }

  async function generateDraft() {
    setDrafting(true);
    setDraftError('');
    try {
      const res = await api('/api/drafts', { method: 'POST', body: JSON.stringify({ message: incoming, contactId: contactId ?? undefined }) });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { setToken(null); setAuthed(false); return; }
      if (!res.ok) return setDraftError(data.error ?? 'Something went wrong');
      setDrafts((d) => [data.draft, ...d]);
      setIncoming('');
    } catch {
      setDraftError('Could not reach the server.');
    } finally {
      setDrafting(false);
    }
  }

  async function decide(d: Draft, status: 'approved' | 'rejected') {
    setDraftError('');
    try {
      const res = await api(`/api/drafts/${d.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, finalText: edits[d.id] ?? d.generated }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setDraftError(data.error ?? 'Something went wrong');
      setDrafts((list) => list.map((x) => (x.id === d.id ? data.draft : x)));
    } catch {
      setDraftError('Could not reach the server.');
    }
  }

  async function save() {
    if (!server) return setError('Settings not loaded. Is the backend running?');
    setError('');
    try {
      const res = await api('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({
          ...server,
          autoReplyEnabled: autoReply,
          defaultReplyMode: autoReply ? 'automatic' : 'draft_only',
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

  return {
    email, setEmail, autoReply, setAutoReply, emojis, setEmojis, slang, setSlang, tone, setTone, length, setLength, saved, setSaved, authed, setAuthed, onboarded, setOnboarded, server, setServer, error, setError, incoming, setIncoming, drafts, setDrafts, edits, setEdits, draftError, setDraftError, notes, setNotes, proposals, setProposals, learnDone, setLearnDone, drafting, setDrafting, confirmDelete, setConfirmDelete, contacts, setContacts, contactId, setContactId, newName, setNewName, newRel, setNewRel, newNote, setNewNote, contactError, setContactError, importName, setImportName, importText, setImportText, importBusy, setImportBusy, importError, setImportError, importResult, setImportResult, addContact, removeContact, deleteAccount, proposeNote, saveNote, dismissProposal, removeNote, importChat, generateDraft, decide, save, tones, lengths,
  };
}

export type AppData = ReturnType<typeof useAppData>;
