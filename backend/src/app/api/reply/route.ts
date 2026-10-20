import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { defaultSettings } from "@/lib/settings-schema";
import { requireUserId } from "@/lib/auth";
import { aiErrorResponse, generate } from "@/lib/ai";
import { limitReached, takeAiQuota } from "@/lib/ai-quota";
import { buildSystemPrompt, buildUserPrompt, type PromptContact } from "@/lib/prompt";

export const runtime = "nodejs";
export const OPTIONS = () => new Response(null, { status: 204 });

const bodySchema = z.object({
  message: z.string().trim().min(1).max(4000),
  contactId: z.string().optional(),
  channel: z.enum(["personal", "business"]).default("personal"),
});

/**
 * Stateless reply engine. Given an incoming message and an optional contact, return a styled reply
 * in the signed-in user's voice. Does not persist anything; the caller (personal listener, business
 * webhook, or a future outbox) decides whether to send or save the reply.
 */
export async function POST(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter the message to reply to" }, { status: 400 });

  // Scoped by userId so nobody can draft a reply against someone else's contact.
  const contact = parsed.data.contactId
    ? await prisma.contact.findFirst({ where: { id: parsed.data.contactId, userId } })
    : null;
  if (parsed.data.contactId && !contact) return NextResponse.json({ error: "Contact not found" }, { status: 404 });

  const [settings, notes] = await Promise.all([
    prisma.personalizationSettings.findUnique({ where: { userId } }),
    prisma.styleNote.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, take: 20, select: { text: true } }),
  ]);

  const system = buildSystemPrompt(
    settings ?? defaultSettings,
    notes.map((n) => n.text),
    (contact as PromptContact) ?? null,
  );
  const user = buildUserPrompt(parsed.data.message);

  if (!(await takeAiQuota(userId))) return limitReached();

  let reply: string | undefined;
  try {
    reply = await generate(system, user);
  } catch (e) {
    return aiErrorResponse(e);
  }
  if (reply === undefined) return NextResponse.json({ error: "AI replies are not configured" }, { status: 503 });

  return NextResponse.json({ reply, channel: parsed.data.channel, contactId: contact?.id ?? null });
}
