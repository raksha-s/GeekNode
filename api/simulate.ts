import type Anthropic from "@anthropic-ai/sdk";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  SimulateRequestSchema,
  SimulateResponseSchema,
  type SimulateResponse,
  type ScenarioTag,
} from "./_shared/schemas";
import type {
  FlowEdgePayload,
  FlowNodePayload,
  ScenarioGraphPayload,
} from "./_shared/types";
import {
  errorResponse,
  getAnthropic,
  getModel,
  jsonResponse,
  readJson,
} from "./_shared/anthropic";
import { requireAuth } from "./_shared/auth";

export const config = { maxDuration: 60 };

/**
 * POST /api/simulate
 *
 * Replaces the client-side mock pipeline:
 *   buildScenarios() + buildCumulativeInsights() + SCENARIO_DISTRIBUTION
 *
 * Request:  { projectId, brief, refinements?, totalUsers? }
 * Response: { scenarios, distribution, successRate, summary, insights }
 *
 * The model is asked to return a single JSON object matching
 * SimulateResponseSchema. We force JSON via a tool-use forced choice,
 * then zod-validate before returning.
 */

const SYSTEM_PROMPT = `You are GeekNode, a behavioural simulator that turns a product brief into four user-flow scenarios (best, expected, worst, new) and a single cumulative insights summary.

Return ONLY a JSON object that matches the provided tool's "result" schema. Each scenario graph must have 5–8 nodes (keep it tight) with realistic step / friction / dropoff / success / hesitation kinds and weighted edges (1–4). Distribution percentages must sum to 100. successRate must be the weighted conversion across scenarios.

CRITICAL — be concise on the trailing fields so the response fits the token budget:
- summary: 1–2 sentences, under 50 words.
- insights.perScenario.topFriction / topDropoff: max 3 short items each.
- insights.recommendations: 3–5 short bullets, one line each.
ALL five top-level fields (scenarios, distribution, successRate, summary, insights) MUST be populated — never omit any.

CRITICAL — conservation of users (every node must account for 100% of incoming traffic):
- For every non-terminal node, the percentages on its OUTGOING edges MUST sum to exactly 100. No silent leakage. If the model's instinct is "75% continue, the rest drop off", the remaining 25% MUST be represented as one or more explicit outgoing edges to friction / hesitation / dropoff nodes.
- Edge labels MUST be in the form "NN%" (e.g. "75%", "12%"). Use whole integers. Do not use ranges, words, or omit the label.
- A node is "terminal" only if it has zero outgoing edges AND is of kind "success" or "dropoff". Every other node must branch to account for all of its inbound users.
- After drafting the graph, mentally re-walk it: 100% enter the entry node; at every fork the children's percentages sum to 100; the leaves' percentages sum to 100. If they don't, fix the graph before returning.

CRITICAL — multiple failure modes (do not collapse to binary yes/no):
- Real flows lose users for several reasons at once: usability friction (confusing UI, unclear copy, too many fields), hesitation (privacy doubt, social proof missing, decision paralysis), and hard drop-off (errors, abandonment, "not interested"). Whenever a step has visible UI complexity, model AT LEAST TWO distinct failure children with different kinds — e.g. a "friction" node for the usability cost AND a "dropoff" node for users who abandon — not a single catch-all.
- "hesitation" nodes represent users who pause but eventually continue; they should have an outgoing edge back into the main flow with a recovery percentage, plus a smaller leak to dropoff.
- Use "dashed" edge variant (data.variant: "dashed") for leak edges to friction / dropoff / hesitation; use "solid" for the main happy path.

Node positions are computed downstream by an auto-layout pass — set them to {x:0,y:0} or any value; they will be discarded.`;

const SCENARIO_GRAPH_SCHEMA = {
  type: "object" as const,
  additionalProperties: false,
  required: ["nodes", "edges"],
  properties: {
    nodes: {
      type: "array" as const,
      items: {
        type: "object" as const,
        additionalProperties: false,
        required: ["id", "position", "data"],
        properties: {
          id: { type: "string" as const },
          position: {
            type: "object" as const,
            additionalProperties: false,
            required: ["x", "y"],
            properties: {
              x: { type: "number" as const },
              y: { type: "number" as const },
            },
          },
          data: {
            type: "object" as const,
            additionalProperties: false,
            required: ["kind", "label"],
            properties: {
              kind: {
                type: "string" as const,
                enum: ["step", "success", "friction", "dropoff", "hesitation"],
              },
              label: { type: "string" as const },
              sublabel: { type: "string" as const },
            },
          },
        },
      },
    },
    edges: {
      type: "array" as const,
      items: {
        type: "object" as const,
        additionalProperties: false,
        required: ["id", "source", "target"],
        properties: {
          id: { type: "string" as const },
          source: { type: "string" as const },
          target: { type: "string" as const },
          label: { type: "string" as const },
          data: {
            type: "object" as const,
            additionalProperties: false,
            properties: {
              weight: { type: "number" as const },
              variant: { type: "string" as const, enum: ["solid", "dashed"] },
            },
          },
        },
      },
    },
  },
};

const SCENARIO_INSIGHT_SCHEMA = {
  type: "object" as const,
  additionalProperties: false,
  required: ["topFriction", "topDropoff", "conversion"],
  properties: {
    topFriction: { type: "array" as const, items: { type: "string" as const } },
    topDropoff: { type: "array" as const, items: { type: "string" as const } },
    conversion: { type: "number" as const },
  },
};

const fourTags = <T extends object>(item: T) => ({
  type: "object" as const,
  additionalProperties: false,
  required: ["best", "expected", "worst", "new"],
  properties: { best: item, expected: item, worst: item, new: item },
});

const RESPONSE_TOOL: Anthropic.Messages.Tool = {
  name: "return_simulation",
  description: "Return the simulation result as a single JSON payload.",
  input_schema: {
    type: "object",
    additionalProperties: false,
    required: [
      "scenarios",
      "distribution",
      "successRate",
      "summary",
      "insights",
    ],
    properties: {
      scenarios: fourTags(SCENARIO_GRAPH_SCHEMA),
      distribution: fourTags({ type: "number" as const }),
      successRate: { type: "number" },
      summary: { type: "string" },
      insights: {
        type: "object",
        additionalProperties: false,
        required: ["perScenario", "recommendations"],
        properties: {
          perScenario: fourTags(SCENARIO_INSIGHT_SCHEMA),
          recommendations: {
            type: "array",
            items: { type: "string" },
          },
        },
      },
    },
  },
};

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  if (req.method !== "POST") return errorResponse(res, "Method not allowed", 405);

  if (!requireAuth(req, res)) return;

  if (!checkRateLimit(req, res)) return;

  let raw: unknown;
  try {
    raw = readJson(req);
  } catch (e) {
    return errorResponse(res, (e as Error).message, 400);
  }

  const parsed = SimulateRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return errorResponse(res, parsed.error.message, 400);
  }
  const { brief, refinements = [], totalUsers } = parsed.data;

  let client;
  try {
    client = getAnthropic();
  } catch (e) {
    return errorResponse(res, (e as Error).message, 500);
  }

  const userPrompt = [
    `Brief:\n${brief}`,
    refinements.length
      ? `Refinements (latest last):\n${refinements.map((r, i) => `${i + 1}. ${r}`).join("\n")}`
      : "",
    `Total simulated users: ${totalUsers}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  let toolInput: unknown;
  try {
    const message = await client.messages.create({
      model: getModel(),
      max_tokens: 8192,
      system: SYSTEM_PROMPT,
      tools: [RESPONSE_TOOL],
      tool_choice: { type: "tool", name: RESPONSE_TOOL.name },
      messages: [{ role: "user", content: userPrompt }],
    });
    const toolUse = message.content.find(
      (b: { type: string }) => b.type === "tool_use"
    );
    if (!toolUse || toolUse.type !== "tool_use") {
      return errorResponse(res, "Model did not return a tool_use block", 502);
    }
    toolInput = toolUse.input;
  } catch (e) {
    return errorResponse(res, `Anthropic call failed: ${(e as Error).message}`, 502);
  }

  const validated = SimulateResponseSchema.safeParse(toolInput);
  if (!validated.success) {
    return errorResponse(
      res,
      `Model output failed schema validation: ${validated.error.message}`,
      502
    );
  }

  const conserved: SimulateResponse = {
    ...validated.data,
    scenarios: Object.fromEntries(
      (Object.keys(validated.data.scenarios) as ScenarioTag[]).map((tag) => [
        tag,
        enforceConservation(validated.data.scenarios[tag]),
      ])
    ) as Record<ScenarioTag, ScenarioGraphPayload>,
  };

  const response: SimulateResponse = normaliseDistribution(conserved);
  jsonResponse(res, response);
}

/** Defensive: scale the distribution so the tags sum to exactly 100. */
function normaliseDistribution(r: SimulateResponse): SimulateResponse {
  const tags = Object.keys(r.distribution) as ScenarioTag[];
  const total = tags.reduce((s, t) => s + (r.distribution[t] ?? 0), 0);
  if (total === 0 || total === 100) return r;
  const scaled = { ...r.distribution };
  for (const t of tags) scaled[t] = Math.round((scaled[t]! / total) * 100);
  return { ...r, distribution: scaled };
}

/**
 * Enforce conservation of users on every non-terminal node:
 *   - parse "NN%" labels on outgoing edges
 *   - scale to 100 if model overshot
 *   - inject a synthetic "dropoff" node + edge to absorb leakage if undershot
 *   - rewrite all edge labels to whole-integer "NN%" form
 *
 * Mutates a copy; never the input.
 */
function enforceConservation(graph: ScenarioGraphPayload): ScenarioGraphPayload {
  const nodes: FlowNodePayload[] = graph.nodes.map((n) => ({ ...n }));
  const edges: FlowEdgePayload[] = graph.edges.map((e) => ({ ...e }));

  const byNodeId = new Map(nodes.map((n) => [n.id, n]));
  const outgoingByNodeId = new Map<string, FlowEdgePayload[]>();
  for (const e of edges) {
    if (!outgoingByNodeId.has(e.source)) outgoingByNodeId.set(e.source, []);
    outgoingByNodeId.get(e.source)!.push(e);
  }

  let synthCounter = 0;
  for (const node of nodes) {
    const out = outgoingByNodeId.get(node.id);
    if (!out || out.length === 0) continue;

    // Parse current percentages; missing/unparseable counts as 0.
    const parsed = out.map((e) => parsePct(e.label));
    const sum = parsed.reduce((s, p) => s + p, 0);

    if (sum === 100) {
      writeLabels(out, parsed);
      continue;
    }

    if (sum > 100) {
      // Scale proportionally; rounding error goes to the largest bucket.
      const scaled = parsed.map((p) => Math.round((p / sum) * 100));
      const drift = 100 - scaled.reduce((s, p) => s + p, 0);
      if (drift !== 0) {
        const idx = scaled.indexOf(Math.max(...scaled));
        scaled[idx] += drift;
      }
      writeLabels(out, scaled);
      continue;
    }

    // sum < 100 — fill the gap.
    const remainder = 100 - sum;

    // Case A: any edges had unparseable / zero labels — distribute the remainder evenly across them.
    const blankIdx = parsed
      .map((p, i) => (p === 0 ? i : -1))
      .filter((i) => i >= 0);
    if (blankIdx.length > 0) {
      const share = Math.floor(remainder / blankIdx.length);
      let leftover = remainder - share * blankIdx.length;
      for (const i of blankIdx) {
        parsed[i] = share + (leftover > 0 ? 1 : 0);
        if (leftover > 0) leftover -= 1;
      }
      writeLabels(out, parsed);
      continue;
    }

    // Case B: every outgoing edge already had a non-zero %, but they undersum.
    // Inject a synthetic dropoff node + edge for the missing remainder.
    synthCounter += 1;
    const synthId = `${node.id}__synth_dropoff_${synthCounter}`;
    nodes.push({
      id: synthId,
      position: { x: 0, y: 0 },
      data: {
        kind: "dropoff",
        label: "Unaccounted dropoff",
        sublabel: "Auto-added to balance flow",
      },
    });
    byNodeId.set(synthId, nodes[nodes.length - 1]!);
    const synthEdge: FlowEdgePayload = {
      id: `${node.id}__synth_e_${synthCounter}`,
      source: node.id,
      target: synthId,
      label: `${remainder}%`,
      data: { variant: "dashed" },
    };
    edges.push(synthEdge);
    writeLabels(out, parsed);
  }

  return { nodes, edges };
}

function parsePct(label: string | undefined): number {
  if (!label) return 0;
  const m = label.match(/(\d+)\s*%/);
  if (!m) return 0;
  const n = Number.parseInt(m[1]!, 10);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(100, n);
}

function writeLabels(edges: FlowEdgePayload[], pcts: number[]): void {
  for (let i = 0; i < edges.length; i += 1) {
    edges[i]!.label = `${pcts[i] ?? 0}%`;
  }
}

/**
 * Per-IP rate limit: max 30 simulations / hour / IP.
 *
 * Module-scope Map — only blocks within a single edge instance, but that's
 * still meaningful protection. The password gate is the real security; this
 * is a hygiene backstop in case the password leaks. Anthropic spending caps
 * are the absolute safety net.
 */
const RATE_LIMIT_MAX = 30;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const rateLimitHits = new Map<string, number[]>();

function readHeader(req: VercelRequest, name: string): string {
  const raw = req.headers[name];
  if (Array.isArray(raw)) return raw[0] ?? "";
  return raw ?? "";
}

function checkRateLimit(req: VercelRequest, res: VercelResponse): boolean {
  const ip =
    readHeader(req, "x-forwarded-for").split(",")[0]?.trim() ||
    readHeader(req, "x-real-ip") ||
    "unknown";
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const hits = (rateLimitHits.get(ip) ?? []).filter((t) => t > cutoff);
  if (hits.length >= RATE_LIMIT_MAX) {
    errorResponse(
      res,
      `Rate limit: max ${RATE_LIMIT_MAX} simulations per hour. Try again later.`,
      429
    );
    return false;
  }
  hits.push(now);
  rateLimitHits.set(ip, hits);
  return true;
}
