import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth";

export const runtime = "nodejs";
export const OPTIONS = () => new Response(null, { status: 204 });

export async function GET(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, onboardedAt: true } });
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  return NextResponse.json({ email: user.email, onboarded: !!user.onboardedAt });
}

/** Deletes the account. Settings, drafts, notes, contacts and events go with it (cascading relations). */
export async function DELETE(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  await prisma.$transaction([
    prisma.user.delete({ where: { id: userId } }),
    ...(user.email ? [prisma.loginCode.deleteMany({ where: { email: user.email } })] : []),
  ]);
  return NextResponse.json({ ok: true });
}
