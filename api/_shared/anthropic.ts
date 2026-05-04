import Anthropic from "@anthropic-ai/sdk";

/**
 * Anthropic SDK client factory for the edge runtime.
 *
 * Reads ANTHROPIC_API_KEY and ANTHROPIC_MODEL from process.env (Vercel
 * exposes both at runtime). Throws a clear error if the key is missing
 * so the handler returns a 500 with a useful message instead of a
 * cryptic SDK failure.
 *
 * NEVER import this file from anywhere under apps/geeknode/src/ — it is
 * server-only and would leak the SDK + key surface into the browser bundle.
 */

// Haiku is fast enough to fit the 25s Edge budget on Vercel Hobby. Sonnet
// is more capable but routinely exceeded the timeout when forced to emit
// 4 scenario graphs as a single JSON tool response. Override via
// ANTHROPIC_MODEL env var if you've moved off Hobby. See DECISIONS.md F9.
export const DEFAULT_MODEL = "claude-haiku-4-5";

export function getAnthropic(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY missing — set it in .env or the Vercel project env."
    );
  }
  return new Anthropic({ apiKey });
}

export function getModel(): string {
  return process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;
}

/* ── HTTP helpers shared by all handlers ─────────────────────── */

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export function errorResponse(message: string, status = 500): Response {
  return jsonResponse({ error: message }, status);
}

export async function readJson<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new Error("Invalid JSON body");
  }
}
