import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth";
import { aiErrorResponse, generate } from "@/lib/ai";
import { limitReached, takeAiQuota } from "@/lib/ai-quota";

export const runtime = "nodejs";
export const OPTIONS = () => new Response(null, { status: 204 });

/** Proposes (does not save) a style preference from how the user edited an approved draft. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { id } = await params;

  const d = await prisma.draft.findFirst({ where: { id, userId, status: "approved" } });
  if (!d?.finalText || d.finalText === d.generated) {
    return NextResponse.json({ error: "Nothing to learn: this draft was not edited" }, { status: 400 });
  }

  if (!(await takeAiQuota(userId))) return limitReached();

  let note: string | undefined;
  try {
    note = await generate(
      "You compare an AI-written reply with the user's edited version. Describe the user's writing-style preference " +
        "in ONE short imperative sentence (max 20 words), general enough to apply to future replies and not specific to this " +
        "conversation. Output only the sentence.",
      `Original reply:\n<original>\n${d.generated}\n</original>\n\nUser's edited reply:\n<edited>\n${d.finalText}\n</edited>`,
    );
  } catch (e) {
    return aiErrorResponse(e);
  }
  if (note === undefined) return NextResponse.json({ error: "AI replies are not configured" }, { status: 503 });
  return NextResponse.json({ note: note.slice(0, 200) });
}
