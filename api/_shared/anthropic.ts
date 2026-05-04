import Anthropic from "@anthropic-ai/sdk";
import type { VercelRequest, VercelResponse } from "@vercel/node";

/**
 * Anthropic SDK client factory for the Vercel Node serverless runtime.
 *
 * Reads ANTHROPIC_API_KEY and ANTHROPIC_MODEL from process.env. Throws a
 * clear error if the key is missing so the handler returns a 500 with a
 * useful message.
 *
 * NEVER import this file from anywhere under apps/geeknode/src/ — it is
 * server-only and would leak the SDK + key surface into the browser bundle.
 */

// Default to Haiku to fit within Hobby's 60s function budget. Sonnet
// generating 4 scenario graphs at 8192 max_tokens routinely takes
// 60-90s wall-clock, which exceeds the cap. Haiku at the reduced
// max_tokens (see simulate.ts) finishes in ~25-30s. Override via
// ANTHROPIC_MODEL env var (e.g. on Pro plan with 300s budget).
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

export function jsonResponse(
  res: VercelResponse,
  body: unknown,
  status = 200
): void {
  res.status(status).setHeader("content-type", "application/json").send(body);
}

export function errorResponse(
  res: VercelResponse,
  message: string,
  status = 500
): void {
  jsonResponse(res, { error: message }, status);
}

/**
 * Vercel Node runtime auto-parses JSON when content-type is
 * application/json — `req.body` is already the parsed object. Falls back
 * to manual parsing for safety if the body arrived as a string/buffer.
 */
export function readJson<T = unknown>(req: VercelRequest): T {
  const body = req.body;
  if (body == null) {
    throw new Error("Empty request body");
  }
  if (typeof body === "string") {
    try {
      return JSON.parse(body) as T;
    } catch {
      throw new Error("Invalid JSON body");
    }
  }
  return body as T;
}
