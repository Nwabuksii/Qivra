import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth";

export const runtime = "nodejs";
export const OPTIONS = () => new Response(null, { status: 204 });

const MAX_CONTACTS = 100;
const select = { id: true, name: true, relationship: true, note: true } as const;
const bodySchema = z.object({
  name: z.string().trim().min(1).max(60),
  relationship: z.enum(["friend", "family", "work", "customer", "other"]),
  note: z.string().trim().max(200).optional(),
});

export async function GET(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const contacts = await prisma.contact.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select });
  return NextResponse.json({ contacts });
}

export async function POST(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a name and pick a relationship" }, { status: 400 });
  if ((await prisma.contact.count({ where: { userId } })) >= MAX_CONTACTS) {
    return NextResponse.json({ error: `You can keep up to ${MAX_CONTACTS} contacts.` }, { status: 400 });
  }
  const { note, ...rest } = parsed.data;
  const contact = await prisma.contact.create({ data: { userId, ...rest, note: note || null }, select });
  return NextResponse.json({ contact });
}
