import { SignJWT, jwtVerify } from "jose";
import { createHash, timingSafeEqual } from "node:crypto";

function key() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set in .env (32+ characters)");
  return new TextEncoder().encode(s);
}

export const signToken = (userId: string) =>
  new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(userId).setExpirationTime("30d").sign(key());

/** Returns the signed-in user's id from the Bearer token, or null. */
export async function requireUserId(request: Request): Promise<string | null> {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  const k = key(); // outside try: a missing secret must fail loudly, not look like a bad token
  try {
    const { payload } = await jwtVerify(header.slice(7), k);
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

export const hashCode = (email: string, code: string) =>
  createHash("sha256").update(`${email}:${code}`).digest("hex");

export const safeEqual = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
