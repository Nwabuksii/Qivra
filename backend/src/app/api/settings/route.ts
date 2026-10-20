import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { defaultSettings, personalizationSettingsSchema } from "@/lib/settings-schema";
import { requireUserId } from "@/lib/auth";

export const runtime = "nodejs";
export const OPTIONS = () => new Response(null, { status: 204 });

const unauthorized = () => NextResponse.json({ error: "Not signed in" }, { status: 401 });

export async function GET(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return unauthorized();
  try {
    const settings = await prisma.personalizationSettings.upsert({
      where: { userId }, update: {}, create: { userId, ...defaultSettings },
    });
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("GET /api/settings failed", error);
    return NextResponse.json({ error: "Could not load settings. Check the database connection." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const userId = await requireUserId(request);
  if (!userId) return unauthorized();
  const body: unknown = await request.json().catch(() => null);
  const parsed = personalizationSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings", details: parsed.error.flatten() }, { status: 400 });
  }
  try {
    const settings = await prisma.personalizationSettings.upsert({
      where: { userId }, update: parsed.data, create: { userId, ...parsed.data },
    });
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("PUT /api/settings failed", error);
    return NextResponse.json({ error: "Could not save settings. Check the database connection." }, { status: 503 });
  }
}
