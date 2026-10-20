import { NextResponse } from "next/server";

/** A failed AI call. `message` (with provider detail) goes to the logs; `userMessage` goes to the user. */
export class AiError extends Error {
  constructor(message: string, readonly userMessage: string, readonly status = 502) {
    super(message);
  }
}

// Provider HTTP status -> what the user should be told.
function failFromStatus(provider: string, status: number, body: string) {
  const detail = `${provider} ${status}: ${body.slice(0, 300)}`;
  if (status === 429) return new AiError(detail, "The AI is busy right now. Try again in a minute.", 429);
  if (status === 413) return new AiError(detail, "That is too much text for the AI. Try a shorter chat.", 413);
  if (status === 401 || status === 403) return new AiError(detail, "The AI service is not set up correctly. Contact support.");
  return new AiError(detail, "The AI service had a problem. Try again.");
}

// Empty text: a reasoning model that spends its whole token budget thinking ends with finish_reason "length"/"max_tokens".
function failEmpty(provider: string, model: string | undefined, reason: string | null | undefined) {
  const cut = reason === "length" || reason === "max_tokens";
  return new AiError(
    `${provider} (${model ?? "default model"}) returned empty text, finish_reason=${reason ?? "unknown"}`,
    cut ? "The AI ran out of room before finishing. Try again." : "The AI returned an empty reply. Try again.",
  );
}

/** Log a failed AI call and build the JSON error response for the caller to return. */
export function aiErrorResponse(e: unknown) {
  console.error("AI request failed", e);
  const ai = e instanceof AiError ? e : null;
  return NextResponse.json(
    { error: ai?.userMessage ?? "Could not reach the AI. Try again." },
    { status: ai?.status ?? 502 },
  );
}

/**
 * AI_PROVIDER=anthropic (default) uses Claude; anything else is treated as an OpenAI-compatible API
 * (Groq, Gemini, OpenRouter, OpenAI...) configured by AI_BASE_URL + AI_API_KEY + AI_MODEL.
 * Returns undefined when not configured; throws AiError when the provider fails or returns nothing.
 */
export async function generate(system: string, user: string): Promise<string | undefined> {
  const { AI_PROVIDER = "anthropic", AI_API_KEY, AI_BASE_URL, AI_MODEL } = process.env;
  if (!AI_API_KEY) return undefined;

  if (AI_PROVIDER === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": AI_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: AI_MODEL ?? "claude-sonnet-5-5", max_tokens: 1500, system, messages: [{ role: "user", content: user }] }),
    });
    if (!res.ok) throw failFromStatus("Anthropic", res.status, await res.text());
    const data = (await res.json()) as { content?: { type: string; text?: string }[]; stop_reason?: string };
    const text = data.content?.find((c) => c.type === "text")?.text?.trim();
    if (!text) throw failEmpty("Anthropic", AI_MODEL, data.stop_reason);
    return text;
  }

  if (!AI_BASE_URL || !AI_MODEL) return undefined;
  const res = await fetch(`${AI_BASE_URL.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${AI_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ model: AI_MODEL, max_tokens: 1500, messages: [{ role: "system", content: system }, { role: "user", content: user }] }),
  });
  if (!res.ok) throw failFromStatus(AI_PROVIDER, res.status, await res.text());
  const data = (await res.json()) as { choices?: { message?: { content?: string }; finish_reason?: string }[] };
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw failEmpty(AI_PROVIDER, AI_MODEL, data.choices?.[0]?.finish_reason);
  return text;
}
