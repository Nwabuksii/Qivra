const hits = new Map<string, number[]>();

/**
 * True when `key` already made `max` requests in the last `windowMs`; otherwise records this one.
 * shortcut: in-memory, so per server instance and reset on restart; move to Redis/the database before running several instances.
 */
export function tooMany(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  const blocked = recent.length >= max;
  if (!blocked) recent.push(now);
  hits.set(key, recent);
  if (hits.size > 10_000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return blocked;
}

/** shortcut: trusts X-Forwarded-For, so only accurate behind a proxy you control (Vercel, nginx...). */
export const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
