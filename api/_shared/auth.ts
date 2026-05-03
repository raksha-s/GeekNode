/**
 * Shared password gate for /api/* edge handlers.
 *
 * The site is publicly reachable but the cost surface (any handler that
 * calls Anthropic) requires a shared password. The browser client stores
 * the password in localStorage and sends it as `x-gn-password`.
 *
 * Usage at the top of a handler:
 *
 *   const denied = requireAuth(req);
 *   if (denied) return denied;
 *
 * If SITE_PASSWORD is unset on the server, every request is denied with
 * 503 — fail-closed so a misconfigured deploy can't silently leak credits.
 */
import { errorResponse } from "./anthropic";

export const AUTH_HEADER = "x-gn-password";

/** Constant-time string compare to avoid trivial timing leaks. */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

export function requireAuth(req: Request): Response | null {
  const expected = process.env.SITE_PASSWORD;
  if (!expected) {
    return errorResponse(
      "Server misconfigured: SITE_PASSWORD not set",
      503
    );
  }
  const provided = req.headers.get(AUTH_HEADER) ?? "";
  if (!provided || !safeEqual(provided, expected)) {
    return errorResponse("Unauthorized", 401);
  }
  return null;
}
