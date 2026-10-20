import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Counts one AI call against the user's daily limit (DAILY_DRAFT_LIMIT, default 50 per 24h).
 * Returns false when the limit is reached.
 * shortcut: check-then-insert, so simultaneous requests can overshoot the limit by a few; use a transaction if that matters.
 */
export async function takeAiQuota(userId: string) {
  const limit = Number(process.env.DAILY_DRAFT_LIMIT ?? 50);
  const used = await prisma.aiUse.count({ where: { userId, createdAt: { gte: new Date(Date.now() - 86_400_000) } } });
  if (used >= limit) return false;
  await prisma.aiUse.create({ data: { userId } });
  return true;
}

export const limitReached = () =>
  NextResponse.json({ error: "Daily AI limit reached. Try again tomorrow." }, { status: 429 });
