import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth";
import { defaultSettings, personalizationSettingsSchema } from "@/lib/settings-schema";

export const runtime = "nodejs";
export const OPTIONS = () => new Response(null, { status: 204 });

const bodySchema = z.object({
  consent: z.literal(true),
  settings: personalizationSettingsSchema
    .pick({ tone: true, messageLength: true, emojiLevel: true, useSlang: true, useAbbreviations: true }),
});

/** Saves the first style choices and records that the user read how it works and consented. */
export async function POST(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please review the choices and accept to continue" }, { status: 400 });

  await prisma.$transaction([
    prisma.personalizationSettings.upsert({
      where: { userId }, update: parsed.data.settings, create: { userId, ...defaultSettings, ...parsed.data.settings },
    }),
    prisma.user.update({ where: { id: userId }, data: { onboardedAt: new Date() } }),
  ]);
  return NextResponse.json({ ok: true });
}
