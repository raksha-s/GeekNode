import type { VercelRequest, VercelResponse } from "@vercel/node";
import { errorResponse } from "./anthropic";

/**
 * Shared password gate for /api/* handlers (Node serverless runtime).
 *
 * The site is publicly reachable but the cost surface (any handler that
 * calls Anthropic) requires a shared password. The browser client stores
 * the password in localStorage and sends it as `x-gn-password`.
 *
 * Usage at the top of a handler:
 *
 *   if (!requireAuth(req, res)) return;
 *
 * If SITE_PASSWORD is unset on the server, every request is denied with
 * 503 — fail-closed so a misconfigured deploy can't silently leak credits.
 */

export const AUTH_HEADER = "x-gn-password";

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

function readHeader(req: VercelRequest, name: string): string {
  const raw = req.headers[name.toLowerCase()];
  if (Array.isArray(raw)) return raw[0] ?? "";
  return raw ?? "";
}

export function requireAuth(req: VercelRequest, res: VercelResponse): boolean {
  const expected = process.env.SITE_PASSWORD;
  if (!expected) {
    errorResponse(res, "Server misconfigured: SITE_PASSWORD not set", 503);
    return false;
  }
  const provided = readHeader(req, AUTH_HEADER);
  if (!provided || !safeEqual(provided, expected)) {
    errorResponse(res, "Unauthorized", 401);
    return false;
  }
  return true;
}
