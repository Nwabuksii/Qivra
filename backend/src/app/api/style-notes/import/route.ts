import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth";
import { aiErrorResponse, generate } from "@/lib/ai";
import { limitReached, takeAiQuota } from "@/lib/ai-quota";
import { parseChatExport } from "@/lib/chat-import";

export const runtime = "nodejs";
export const OPTIONS = () => new Response(null, { status: 204 });

const MAX_NOTES = 20; // mirrors the cap in style-notes/route.ts
const MAX_IMPORT = 10; // new notes per import
const MAX_SAMPLE = 150; // max messages sampled into the model
const MAX_SAMPLE_CHARS = 6000;
const bodySchema = z.object({
  text: z.string().trim().min(1).max(1_000_000),
  yourName: z.string().trim().min(1).max(60),
});

/**
 * Import a WhatsApp chat export, extract only the signed-in user's own messages, and distill them
 * into durable style notes. The raw transcript is never stored — only the derived preferences are.
 */
export async function POST(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Paste the exported chat and tell us your name in it" }, { status: 400 });
  }

  const { messages, total, senders } = parseChatExport(parsed.data.text, parsed.data.yourName);
  if (messages.length < 5) {
    const hint = senders.length ? ` Senders found in the export: ${senders.join(", ")}.` : "";
    return NextResponse.json(
      { error: `Found only ${messages.length} of your messages (${total} total). Check that the name matches how you appear in the export.${hint}` },
      { status: 400 },
    );
  }

  // Sample a bounded window of the user's messages so the model call stays small and cheap.
  let sample = "";
  let taken = 0;
  for (const msg of messages) {
    if (taken >= MAX_SAMPLE || sample.length + msg.length > MAX_SAMPLE_CHARS) break;
    sample += `- ${msg}\n`;
    taken++;
  }

  if (!(await takeAiQuota(userId))) return limitReached();

  let raw: string | undefined;
  try {
    raw = await generate(
      "You analyze how a person writes from samples of their messages. " +
        "Output ONLY a list of writing-style preferences, one per line, each a short imperative sentence of at most 20 words. " +
        "Cover tone, formality, message length, emoji use, slang/abbreviations, punctuation, capitalization, openings, and language mixing where the evidence supports it. " +
        "Write general rules that apply to future replies, never facts about specific people, events, or secrets. " +
        "Output at most 10 lines; output fewer when the evidence is thin.",
      `The user's messages (one per line):\n<chat>\n${sample}</chat>`,
    );
  } catch (e) {
    return aiErrorResponse(e);
  }

  if (raw === undefined) return NextResponse.json({ error: "AI replies are not configured" }, { status: 503 });

  const candidates = raw
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*\d.)\s]+/, "").trim()) // strip list markers
    .map((l) => l.slice(0, 200))
    .filter(Boolean);

  // Dedupe against existing notes and within the batch.
  const existing = new Set(
    (await prisma.styleNote.findMany({ where: { userId }, select: { text: true } })).map((n) => n.text.toLowerCase()),
  );
  const fresh: string[] = [];
  for (const c of candidates) {
    if (fresh.length >= MAX_IMPORT) break;
    if (existing.has(c.toLowerCase())) continue;
    fresh.push(c);
    existing.add(c.toLowerCase());
  }

  if (!fresh.length) {
    return NextResponse.json({ notes: [], parsed: messages.length, total, message: "No new preferences found in this chat." });
  }

  const room = MAX_NOTES - (await prisma.styleNote.count({ where: { userId } }));
  const toCreate = fresh.slice(0, Math.max(0, room));
  if (!toCreate.length) {
    return NextResponse.json({ error: `You can keep up to ${MAX_NOTES} learned preferences. Remove one first.` }, { status: 400 });
  }

  const notes = await prisma.$transaction(
    toCreate.map((text) => prisma.styleNote.create({ data: { userId, text }, select: { id: true, text: true } })),
  );
  return NextResponse.json({ notes, parsed: messages.length, total });
}
