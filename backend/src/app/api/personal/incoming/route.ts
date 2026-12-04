import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { defaultSettings } from "@/lib/settings-schema";
import { requireUserId } from "@/lib/auth";
import { aiErrorResponse, generate } from "@/lib/ai";
import { limitReached, takeAiQuota } from "@/lib/ai-quota";
import { buildSystemPrompt, buildUserPrompt, type PromptContact } from "@/lib/prompt";

export const runtime = "nodejs";
export const OPTIONS = () => new Response(null, { status: 204 });

const bodySchema = z.object({
  sender: z.string().trim().min(1).max(120),
  text: z.string().trim().min(1).max(4000),
  dedupeKey: z.string().trim().min(1).max(200),
  // Recent chat for context only; it is not stored.
  history: z.array(z.object({ fromMe: z.boolean(), text: z.string().max(1000) })).max(12).default([]),
});

const unique = (userId: string, dedupeKey: string) => ({ userId_dedupeKey: { userId, dedupeKey } });

/**
 * Personal channel entrypoint. The Android notification listener posts an incoming WhatsApp message
 * and receives a styled reply back (which the phone then posts via RemoteInput). Dedupes on
 * `dedupeKey` so a re-delivered notification can never generate or send twice, and returns the
 * stored reply on a retry so the phone's call is idempotent.
 */
export async function POST(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const { sender, text, dedupeKey, history } = parsed.data;

  // Atomic dedupe: create first, rely on the unique constraint to catch duplicates.
  try {
    await prisma.incomingEvent.create({
      data: { userId, channel: "personal", dedupeKey, sender, text },
      select: { id: true },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const existing = await prisma.incomingEvent.findUnique({ where: unique(userId, dedupeKey), select: { reply: true } });
      // Idempotent replay: return the already-generated reply if we have one.
      return NextResponse.json(existing?.reply ? { reply: existing.reply } : { deduplicated: true });
    }
    throw e;
  }

  // Safety gate: never reply automatically unless the user explicitly enabled it.
  const settings = await prisma.personalizationSettings.findUnique({ where: { userId } });
  const s = settings ?? defaultSettings;
  if (!s.autoReplyEnabled || s.defaultReplyMode !== "automatic") {
    await prisma.incomingEvent.update({ where: unique(userId, dedupeKey), data: { status: "ignored" } });
    return NextResponse.json({ ignored: true, reason: "auto_reply_disabled" });
  }

  // Best-effort match by display name; the personal channel has no stable contact id.
  const contact = await prisma.contact.findFirst({ where: { userId, name: sender } });
  if (!contact) {
    await prisma.incomingEvent.update({ where: unique(userId, dedupeKey), data: { status: "ignored" } });
    return NextResponse.json({ ignored: true, reason: "unknown_contact" });
  }

  const notes = await prisma.styleNote.findMany({
    where: { userId }, orderBy: { createdAt: "asc" }, take: 20, select: { text: true },
  });

  const system = buildSystemPrompt(s, notes.map((n) => n.text), contact as PromptContact);
  const user = buildUserPrompt(text, history);

  if (!(await takeAiQuota(userId))) {
    await prisma.incomingEvent.update({ where: unique(userId, dedupeKey), data: { status: "ignored" } });
    return limitReached();
  }

  let reply: string | undefined;
  try {
    reply = await generate(system, user);
  } catch (e) {
    await prisma.incomingEvent.update({ where: unique(userId, dedupeKey), data: { status: "ignored" } });
    return aiErrorResponse(e);
  }

  if (reply === undefined) {
    await prisma.incomingEvent.update({ where: unique(userId, dedupeKey), data: { status: "ignored" } });
    return NextResponse.json({ error: "AI replies are not configured" }, { status: 503 });
  }

  await prisma.incomingEvent.update({ where: unique(userId, dedupeKey), data: { reply, status: "replied" } });
  return NextResponse.json({ reply, contactId: contact.id });
}
