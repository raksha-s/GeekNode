import {
  ChatRequestSchema,
  type ChatRequest,
} from "./_shared/schemas";
import {
  errorResponse,
  getAnthropic,
  getModel,
  readJson,
} from "./_shared/anthropic";
import { requireAuth } from "./_shared/auth";

// Node serverless runtime (default) — streaming SSE, 60s budget.
export const config = { maxDuration: 60 };

/**
 * POST /api/chat
 *
 * Streams refinement chat back as Server-Sent Events. Replaces the 600ms
 * stub assistant in apps/geeknode/src/features/workspace/LeftPanel.tsx.
 *
 * Request:  { projectId, brief, messages: [{role, content}, ...] }
 * Response: text/event-stream — one `data: <delta>\n\n` per chunk,
 *           terminated by `data: [DONE]\n\n`.
 */

const SYSTEM_PROMPT = `You are GeekNode's refinement assistant. The user is iterating on a product brief that drives a behavioural simulation. Reply concisely (under 120 words). When the user asks for a change to the simulation, restate the change crisply so the next /api/simulate call can pick it up. Do not return JSON — this is a conversational channel.`;

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") return errorResponse("Method not allowed", 405);

  const denied = requireAuth(req);
  if (denied) return denied;

  let raw: unknown;
  try {
    raw = await readJson<ChatRequest>(req);
  } catch (e) {
    return errorResponse((e as Error).message, 400);
  }

  const parsed = ChatRequestSchema.safeParse(raw);
  if (!parsed.success) return errorResponse(parsed.error.message, 400);
  const { brief, messages } = parsed.data;

  let client;
  try {
    client = getAnthropic();
  } catch (e) {
    return errorResponse((e as Error).message, 500);
  }

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (payload: string) =>
        controller.enqueue(encoder.encode(`data: ${payload}\n\n`));

      try {
        const upstream = await client.messages.stream({
          model: getModel(),
          max_tokens: 1024,
          system: `${SYSTEM_PROMPT}\n\nCurrent brief:\n${brief}`,
          messages: messages.map(
            (m: { role: "user" | "assistant"; content: string }) => ({
              role: m.role,
              content: m.content,
            })
          ),
        });

        for await (const event of upstream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            send(JSON.stringify({ delta: event.delta.text }));
          }
        }
        send("[DONE]");
      } catch (e) {
        send(JSON.stringify({ error: (e as Error).message }));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      "x-accel-buffering": "no",
    },
  });
}
