// Stub Vercel Edge Function. Confirms the server runtime works end-to-end.
// Real simulation endpoints land in Phase 6+ under /api/simulate/*.
//
// IMPORTANT: Never import @anthropic-ai/sdk or read ANTHROPIC_API_KEY outside
// this /api directory. Any file inside apps/geeknode/src/ runs in the browser.

export const config = { runtime: "edge" } as const;

export default async function handler(_request: Request): Promise<Response> {
  return new Response(
    JSON.stringify({ ok: true, service: "geeknode", phase: 1 }),
    {
      status: 200,
      headers: { "content-type": "application/json" },
    }
  );
}
