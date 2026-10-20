import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashCode, safeEqual, signToken } from "@/lib/auth";

export const runtime = "nodejs";
export const OPTIONS = () => new Response(null, { status: 204 });

const bodySchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  code: z.string().trim().regex(/^\d{6}$/),
});
const invalid = () => NextResponse.json({ error: "Invalid or expired code" }, { status: 400 });

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalid();
  const { email, code } = parsed.data;

  const record = await prisma.loginCode.findUnique({ where: { email } });
  if (!record || record.expiresAt < new Date() || record.attempts >= 5) return invalid();
  await prisma.loginCode.update({ where: { email }, data: { attempts: { increment: 1 } } });
  if (!safeEqual(record.codeHash, hashCode(email, code))) return invalid();

  await prisma.loginCode.delete({ where: { email } });
  const user = await prisma.user.upsert({ where: { email }, update: {}, create: { email }, select: { id: true } });
  return NextResponse.json({ token: await signToken(user.id) });
}
