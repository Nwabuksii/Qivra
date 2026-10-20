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

const draftSelect = { id: true, contactId: true, incoming: true, generated: true, finalText: true, status: true } as const;
const bodySchema = z.object({ message: z.string().trim().min(1).max(4000), contactId: z.string().optional() });

export async function POST(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter the message to reply to" }, { status: 400 });

  // Daily cap per user so a free/paid AI key can't be drained.
  if (!(await takeAiQuota(userId))) return limitReached();

  // Scoped by userId so nobody can point a draft at someone else's contact.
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

  let draft: string | undefined;
  try {
    draft = await generate(system, user);
  } catch (e) {
    return aiErrorResponse(e);
  }
  if (draft === undefined) return NextResponse.json({ error: "AI replies are not configured" }, { status: 503 });
  const saved = await prisma.draft.create({
    data: { userId, contactId: contact?.id, incoming: parsed.data.message, generated: draft },
    select: draftSelect,
  });
  return NextResponse.json({ draft: saved });
}

export async function GET(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const drafts = await prisma.draft.findMany({
    where: { userId }, orderBy: { createdAt: "desc" }, take: 50, select: draftSelect,
  });
  return NextResponse.json({ drafts });
}
