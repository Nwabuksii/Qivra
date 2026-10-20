/**
 * Parse a WhatsApp chat export (Android or iPhone) (the plain `.txt` you get from "Export chat") and return the
 * owner's own messages. Messages from the other participant(s) and system lines are discarded, and
 * nothing here persists the raw transcript — only the derived style notes are kept downstream.
 */

// Android: `12/10/2026, 10:49 - Name: text`   iPhone: `[10/18/26, 10:49:10 PM] Name: text`
// (iPhone puts a narrow no-break space before AM/PM; \s matches it.)
const HEADER = /^(?:\d{1,2}[/.\-]\d{1,2}[/.\-]\d{2,4}.*?\s[-–—]\s|\[\d{1,2}[/.\-]\d{1,2}[/.\-]\d{2,4}[^\]]*\]\s)(.+?):\s(.*)$/;
const MEDIA = /^<(media omitted|voice message omitted|attached[^>]*)>$|^(image|video|audio|sticker|gif|document|contact card) omitted$/i;
// High-confidence system/control lines that carry no writing-style signal (group events, notices, calls).
const SYSTEM = /(messages and calls are end-to-end encrypted|this message was deleted|you deleted this message|changed the group|changed the subject|changed the icon|changed the description|changed this group|is now an admin|security code|missed (voice|video) call|started a (voice|video) call|created group|named this group)/i;

export type ChatParseResult = { messages: string[]; total: number; senders: string[] };

export function parseChatExport(text: string, yourName: string): ChatParseResult {
  const name = yourName.trim().toLowerCase();
  const parsed: { sender: string; text: string }[] = [];
  const senderSet = new Set<string>();
  let current: { sender: string; text: string } | null = null;

  const push = () => {
    if (current && current.text.trim()) parsed.push(current);
    current = null;
  };

  for (const raw of text.split(/\r?\n/)) {
    // Strip the RTL/LTR marks WhatsApp inserts, then keep leading whitespace out of the tail.
    const line = raw.replace(/[\u200e\u200f]/g, "").trimEnd();
    const m = line.match(HEADER);
    if (m) {
      push();
      const sender = m[1].trim();
      senderSet.add(sender);
      current = { sender, text: m[2] };
    } else if (current && !SYSTEM.test(line)) {
      // Continuation of a multi-line message (system/control lines are skipped, not appended).
      current.text += "\n" + line;
    }
    // else: a headerless system/noise line with no open message — ignore it.
  }
  push();

  const messages = parsed
    .filter((p) => p.sender.trim().toLowerCase() === name)
    .map((p) => p.text.trim())
    .filter((t) => t.length > 0 && !MEDIA.test(t));

  return { messages, total: parsed.length, senders: [...senderSet] };
}
