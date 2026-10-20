import { NextResponse } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";

export const runtime = "nodejs";
export const OPTIONS = () => new Response(null, { status: 204 });

const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const bodySchema = z.object({ idToken: z.string().min(20) });

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  const audience = (process.env.GOOGLE_CLIENT_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!parsed.success) return NextResponse.json({ error: "Missing Google token" }, { status: 400 });
  if (!audience.length) return NextResponse.json({ error: "Google sign-in is not configured" }, { status: 503 });

  try {
    const { payload } = await jwtVerify(parsed.data.idToken, googleKeys, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience,
    });
    const email = typeof payload.email === "string" ? payload.email.toLowerCase() : null;
    if (!email || payload.email_verified !== true || !payload.sub) throw new Error("unverified email");

    // Safe to link by email because Google says it is verified.
    const user = await prisma.user.upsert({
      where: { email }, update: { googleId: payload.sub }, create: { email, googleId: payload.sub }, select: { id: true },
    });
    return NextResponse.json({ token: await signToken(user.id) });
  } catch {
    return NextResponse.json({ error: "Google sign-in failed" }, { status: 401 });
  }
}
