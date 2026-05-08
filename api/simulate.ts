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

Return ONLY a JSON object that matches the provided tool's "result" schema. Each scenario graph must have 4–6 nodes (keep it VERY tight to leave token budget for the trailing fields) with realistic step / friction / dropoff / success / hesitation kinds and weighted edges (1–4). Distribution percentages must sum to 100. successRate must be the weighted conversion across scenarios.

CRITICAL — all percentages are WHOLE NUMBERS in the 0–100 range (NEVER fractions in 0–1). successRate must be e.g. 52 (meaning 52%), not 0.52. distribution values like best/expected/worst/new must each be a whole-number percent (sum to 100), not a fraction. If 520 of 1000 simulated users hit the success criteria, successRate is 52 — never 0.52.

CRITICAL — be concise on the trailing fields so the response fits the token budget:
- summary: 1–2 sentences, under 50 words.
- insights.perScenario.topFriction / topDropoff: max 3 short items each.
- insights.recommendations: up to 5 short bullets (max 5, never more), one line each.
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

CRITICAL — UI-affordance failure modes (do not only model navigation/flow failures):
Friction and dropoff nodes must reflect the FULL range of UI/UX failure modes a designer cares about, not just "user got lost". When a step involves visible UI affordances (buttons, icons, forms, mobile interactions, dense screens), prefer specific affordance-level failure causes over generic "user confused" labels. Draw from this taxonomy:
- Hit-target size — button / tap target too small (especially on mobile, <44×44pt)
- Icon / glyph legibility — icon too small, ambiguous, or lacks a text label
- Thumb-reach (mobile) — primary action sits in the top corner, hard to reach one-handed
- Findability — the right control exists but users can't locate it (buried in a menu, low contrast, wrong visual weight)
- Copy / labelling — button label is jargon, CTA verb is unclear, microcopy missing
- Form friction — too many fields, unclear validation, no inline error recovery
- Cognitive load — too many choices on one screen, no clear primary action
- Trust / hesitation — privacy concern, missing social proof, unfamiliar brand, payment anxiety
- Latency / feedback — action taken but no visible response, user re-taps or abandons
- Error-state recovery — error shown but no clear path forward
Pick the most specific failure mode that fits the brief's UI context. Friction-node labels should name the specific affordance issue (e.g. "CTA button too small on mobile", "Icon-only nav unclear", "Primary action below the fold") — not just "User hesitates" or "Confusing step".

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
  const { brief, refinements = [], totalUsers, priorRunSummary } = parsed.data;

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
    priorRunSummary
      ? `Prior run summary (use as a baseline — keep what was sound, evolve labels and recommendations where the brief or refinements have shifted; do NOT just regenerate from scratch):\n${priorRunSummary}`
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

  // Conserve flow on every scenario before any default-derivation reads from
  // the graphs (the synthetic dropoff edges affect conversion estimates).
  const conservedScenarios = Object.fromEntries(
    (Object.keys(validated.data.scenarios) as ScenarioTag[]).map((tag) => [
      tag,
      enforceConservation(validated.data.scenarios[tag]),
    ])
  ) as Record<ScenarioTag, ScenarioGraphPayload>;

  // Trailing fields can be missing when the model hits the token budget.
  // Fill in deterministic defaults so the client never sees a blank panel.
  const filled = withDefaults(validated.data, conservedScenarios);
  const response: SimulateResponse = normalisePercentages(normaliseDistribution(filled));
  jsonResponse(res, response);
}

/** Default distribution to fall back to when the model omits the field. */
const DEFAULT_DISTRIBUTION: Record<ScenarioTag, number> = {
  best: 20,
  expected: 55,
  worst: 15,
  new: 10,
};

/** Estimate conversion (0–100) from a scenario graph: % of terminals that are
 *  success-kind. Mirrors the client's buildInsights heuristic so the fallback
 *  produces stable, sensible numbers without an extra model call. */
function estimateConversion(graph: ScenarioGraphPayload): number {
  if (graph.nodes.length === 0) return 0;
  const sourceIds = new Set(graph.edges.map((e) => e.source));
  const terminals = graph.nodes.filter((n) => !sourceIds.has(n.id));
  if (terminals.length === 0) return 0;
  const successes = terminals.filter((n) => n.data.kind === "success").length;
  return Math.round((successes / terminals.length) * 100);
}

function withDefaults(
  parsed: {
    distribution?: Record<ScenarioTag, number>;
    successRate?: number;
    summary?: string;
    insights?: {
      perScenario?: Record<ScenarioTag, { topFriction: string[]; topDropoff: string[]; conversion: number }>;
      recommendations?: string[];
    };
  },
  scenarios: Record<ScenarioTag, ScenarioGraphPayload>
): SimulateResponse {
  const tags: ScenarioTag[] = ["best", "expected", "worst", "new"];
  const distribution = parsed.distribution ?? DEFAULT_DISTRIBUTION;

  // Per-scenario defaults: pick the first friction and dropoff node labels
  // from each graph as a best-effort fallback.
  const perScenario = {} as Record<ScenarioTag, { topFriction: string[]; topDropoff: string[]; conversion: number }>;
  for (const tag of tags) {
    const fromModel = parsed.insights?.perScenario?.[tag];
    if (fromModel) {
      perScenario[tag] = fromModel;
      continue;
    }
    const g = scenarios[tag];
    const friction = g.nodes.filter((n) => n.data.kind === "friction").map((n) => n.data.label);
    const dropoff = g.nodes.filter((n) => n.data.kind === "dropoff").map((n) => n.data.label);
    perScenario[tag] = {
      topFriction: friction.slice(0, 3),
      topDropoff: dropoff.slice(0, 3),
      conversion: estimateConversion(g),
    };
  }

  const successRate =
    parsed.successRate ??
    Math.round(
      tags.reduce(
        (acc, t) => acc + (distribution[t] * perScenario[t].conversion) / 100,
        0
      )
    );

  const summary =
    parsed.summary ??
    `Simulation completed across ${tags.length} scenarios. Cumulative success rate ${successRate}%.`;

  // Recommendations: prefer model output. When the model truncates and ships
  // an empty array (token budget exhausted on the graphs), derive a small
  // fallback set from the most-cited friction/dropoff labels across scenarios
  // so the Insights panel never shows an empty Recommendations section.
  const fromModel = parsed.insights?.recommendations ?? [];
  const recommendations =
    fromModel.length > 0 ? fromModel : deriveFallbackRecommendations(perScenario);

  return {
    scenarios,
    distribution,
    successRate,
    summary,
    insights: { perScenario, recommendations },
  };
}

/** Derive 3 recommendations from the most-cited friction/dropoff labels
 *  across scenarios. Used when the model truncates before writing
 *  `insights.recommendations`. Returns 1–3 short, actionable suggestions. */
function deriveFallbackRecommendations(
  perScenario: Record<ScenarioTag, { topFriction: string[]; topDropoff: string[]; conversion: number }>
): string[] {
  const tags: ScenarioTag[] = ["expected", "worst", "new", "best"];
  const frictionTally = new Map<string, number>();
  const dropoffTally = new Map<string, number>();
  for (const tag of tags) {
    for (const f of perScenario[tag].topFriction) {
      frictionTally.set(f, (frictionTally.get(f) ?? 0) + 1);
    }
    for (const d of perScenario[tag].topDropoff) {
      dropoffTally.set(d, (dropoffTally.get(d) ?? 0) + 1);
    }
  }
  const topFrictions = [...frictionTally.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label]) => label)
    .slice(0, 2);
  const topDropoff = [...dropoffTally.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label]) => label)[0];

  const recs: string[] = [];
  for (const f of topFrictions) {
    recs.push(`Reduce friction at "${f}" — simplify the step or add inline guidance.`);
  }
  if (topDropoff) {
    recs.push(`Recover users abandoning at "${topDropoff}" — surface a clear next action.`);
  }
  return recs.slice(0, 3);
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

/** Defensive: the model occasionally returns successRate (and per-scenario
 *  conversion) as a fraction in 0–1 instead of a percent in 0–100, which
 *  Math.round then collapses to 0 or 1 in the UI. Rescale anything that
 *  looks fractional. */
function rescalePercent(value: number): number {
  // Strictly < 1: treat as a 0-1 fraction the model returned by mistake.
  // A literal 1 means "1%" and must NOT be rescaled to 100.
  if (value > 0 && value < 1) return Math.round(value * 100);
  return Math.round(value);
}

function normalisePercentages(r: SimulateResponse): SimulateResponse {
  const tags = Object.keys(r.insights.perScenario) as ScenarioTag[];
  const perScenario = { ...r.insights.perScenario };
  for (const t of tags) {
    perScenario[t] = {
      ...perScenario[t],
      conversion: rescalePercent(perScenario[t].conversion),
    };
  }
  return {
    ...r,
    successRate: rescalePercent(r.successRate),
    insights: { ...r.insights, perScenario },
  };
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
