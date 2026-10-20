import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth";

export const runtime = "nodejs";
export const OPTIONS = () => new Response(null, { status: 204 });

const MAX_NOTES = 20;
const bodySchema = z.object({ text: z.string().trim().min(1).max(200) });

export async function GET(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const notes = await prisma.styleNote.findMany({
    where: { userId }, orderBy: { createdAt: "asc" }, select: { id: true, text: true },
  });
  return NextResponse.json({ notes });
}

/** Saves a preference the user has reviewed and confirmed. */
export async function POST(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a short preference" }, { status: 400 });
  if ((await prisma.styleNote.count({ where: { userId } })) >= MAX_NOTES) {
    return NextResponse.json({ error: `You can keep up to ${MAX_NOTES} learned preferences. Remove one first.` }, { status: 400 });
  }
  const note = await prisma.styleNote.create({ data: { userId, text: parsed.data.text }, select: { id: true, text: true } });
  return NextResponse.json({ note });
}
