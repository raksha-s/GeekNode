import type { VercelRequest, VercelResponse } from "@vercel/node";

// Liveness probe. Unauthed by design — used to verify the runtime is up.
// Never imports @anthropic-ai/sdk or reads ANTHROPIC_API_KEY here.

export default function handler(_req: VercelRequest, res: VercelResponse) {
  res
    .status(200)
    .setHeader("content-type", "application/json")
    .send({ ok: true, service: "geeknode", phase: 11 });
}
