import { NextResponse } from "next/server";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashCode } from "@/lib/auth";
<<<<<<< HEAD
import { clientIp, tooMany } from "@/lib/rate-limit";
=======
>>>>>>> d285df0d4941a07ee27bd7dc1a8fdabc026dc03f

export const runtime = "nodejs";
export const OPTIONS = () => new Response(null, { status: 204 });

const bodySchema = z.object({ email: z.string().trim().toLowerCase().pipe(z.email()) });

export async function POST(request: Request) {
<<<<<<< HEAD
  // Stops one person using us to email many strangers. Skipped in dev, where every request shares one address.
  if (process.env.NODE_ENV === "production" && tooMany(`start:${clientIp(request)}`, 10, 3_600_000)) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }
=======
>>>>>>> d285df0d4941a07ee27bd7dc1a8fdabc026dc03f
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
  const { email } = parsed.data;

  const existing = await prisma.loginCode.findUnique({ where: { email } });
  if (existing && Date.now() - existing.createdAt.getTime() < 60_000) {
    return NextResponse.json({ error: "Wait a minute before asking for another code" }, { status: 429 });
  }

  const code = String(randomInt(100000, 1000000));
  const data = { codeHash: hashCode(email, code), expiresAt: new Date(Date.now() + 10 * 60_000), attempts: 0, createdAt: new Date() };
  await prisma.loginCode.upsert({ where: { email }, update: data, create: { email, ...data } });

<<<<<<< HEAD
  const apiKey = process.env.BREVO_API_KEY;
=======
  const apiKey = process.env.RESEND_API_KEY;
>>>>>>> d285df0d4941a07ee27bd7dc1a8fdabc026dc03f
  if (!apiKey) {
    // Dev fallback: no email provider configured, so read the code from the backend terminal.
    console.log(`[dev] VeloceQivra login code for ${email}: ${code}`);
  } else {
<<<<<<< HEAD
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        // EMAIL_FROM must be a sender you verified in Brevo (Senders, Domains & Dedicated IPs).
        sender: { name: "VeloceQivra", email: process.env.EMAIL_FROM },
        to: [{ email }],
        subject: `Your VeloceQivra code: ${code}`,
        textContent: `Your VeloceQivra sign-in code is ${code}. It expires in 10 minutes. If you didn't ask for it, ignore this email.`,
      }),
    });
    if (!res.ok) {
      console.error("Brevo failed", res.status, await res.text());
=======
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? "VeloceQivra <onboarding@resend.dev>",
        to: email,
        subject: `Your VeloceQivra code: ${code}`,
        text: `Your VeloceQivra sign-in code is ${code}. It expires in 10 minutes. If you didn't ask for it, ignore this email.`,
      }),
    });
    if (!res.ok) {
      console.error("Resend failed", res.status, await res.text());
>>>>>>> d285df0d4941a07ee27bd7dc1a8fdabc026dc03f
      return NextResponse.json({ error: "Could not send the email. Try again." }, { status: 502 });
    }
  }
  return NextResponse.json({ ok: true });
}
