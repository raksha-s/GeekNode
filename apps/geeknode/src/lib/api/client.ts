import type {
  AnalyzeRequest,
  AnalyzeResponse,
  ChatRequest,
  SimulateRequest,
  SimulateResponse,
} from "@api/_shared/types";
import { authedFetch } from "./auth";

/**
 * Thin client wrappers around the Vercel Edge Functions in /api.
 *
 * Type-only imports keep zod (and the rest of the schema runtime) out of
 * the browser bundle — Vite/TS strips `import type` lines.
 *
 * All three calls assume the app is hosted on the same origin as /api.
 * For local dev, run `vercel dev` so /api/* resolves; otherwise the
 * fetches will 404 and the caller should fall back to the legacy mocks.
 */

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

async function postJson<TReq, TRes>(path: string, body: TReq): Promise<TRes> {
  const res = await authedFetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let message = `${path} returned ${res.status}`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch {
      /* swallow */
    }
    throw new ApiError(res.status, message);
  }
  return (await res.json()) as TRes;
}

/* ── /api/analyze ─────────────────────────────────────────────── */

export function analyzeBrief(req: AnalyzeRequest): Promise<AnalyzeResponse> {
  return postJson("/api/analyze", req);
}

/* ── /api/simulate ────────────────────────────────────────────── */

export function simulateProject(
  req: SimulateRequest
): Promise<SimulateResponse> {
  return postJson("/api/simulate", req);
}

/* ── /api/chat (SSE stream) ───────────────────────────────────── */

/**
 * Stream chat deltas from /api/chat. Yields each text fragment in order.
 * The async generator completes when the server emits `data: [DONE]`
 * or the connection closes.
 *
 * Usage:
 *   for await (const delta of streamChat({ projectId, brief, messages })) {
 *     setBubble((s) => s + delta);
 *   }
 */
export async function* streamChat(
  req: ChatRequest,
  signal?: AbortSignal
): AsyncGenerator<string, void, void> {
  const res = await authedFetch("/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(req),
    signal,
  });
  if (!res.ok || !res.body) {
    throw new ApiError(res.status, `/api/chat returned ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let sep: number;
    while ((sep = buffer.indexOf("\n\n")) !== -1) {
      const event = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      const line = event.startsWith("data: ") ? event.slice(6) : event;
      if (line === "[DONE]") return;
      try {
        const payload = JSON.parse(line) as { delta?: string; error?: string };
        if (payload.error) throw new ApiError(500, payload.error);
        if (payload.delta) yield payload.delta;
      } catch (e) {
        if (e instanceof ApiError) throw e;
        /* malformed event — skip */
      }
    }
  }
}

export { ApiError };
