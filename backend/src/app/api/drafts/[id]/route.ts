import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth";

export const runtime = "nodejs";
export const OPTIONS = () => new Response(null, { status: 204 });

const bodySchema = z.object({
  status: z.enum(["approved", "rejected"]),
  finalText: z.string().trim().min(1).max(4000).optional(),
});

/** Approve (optionally with the user's edited text) or reject a pending draft. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const { id } = await params;
  const { status, finalText } = parsed.data;

  // Scoped by userId so nobody can touch another user's draft; only pending drafts can be decided.
  const { count } = await prisma.draft.updateMany({
    where: { id, userId, status: "pending" },
    data: { status, finalText: status === "approved" ? finalText : null, decidedAt: new Date() },
  });
  if (!count) return NextResponse.json({ error: "Draft not found or already decided" }, { status: 404 });

  const draft = await prisma.draft.findUnique({
    where: { id }, select: { id: true, incoming: true, generated: true, finalText: true, status: true },
  });
  return NextResponse.json({ draft });
}
