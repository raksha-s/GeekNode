import type {
  FlowEdge,
  FlowNode,
  FlowNodeKind,
} from "@/components/organisms/GraphCanvas/GraphCanvas.types";
import type { ScenarioTag } from "@/stores/projects";
import type { ScenarioGraph, ProjectSimulation } from "@/stores/simulation";

/* ─── Scenario distribution + definitions ──────────────────────────
 * What % of total simulated users land in each scenario, plus a one-line
 * definition for the insights panel. Phase 8 will derive both from the
 * Anthropic API response; for now they're a stable mock so the UI numbers
 * read sensibly across reloads. */
export const SCENARIO_DISTRIBUTION: Record<ScenarioTag, number> = {
  best: 20,
  expected: 55,
  worst: 15,
  new: 10,
};

export const SCENARIO_DEFINITIONS: Record<ScenarioTag, string> = {
  best: "Best case — users with strong intent and no friction; complete the funnel smoothly.",
  expected: "Expected case — typical mixed traffic with normal effort and average drop-off.",
  worst: "Worst case — high-effort sessions that accumulate friction and abandon early.",
  new: "New users — first-time visitors with cold start and unfamiliar with the flow.",
};

/* ─── Product-aware scenario definitions ──────────────────────────────
 * Detects the product type from the brief and tailors each scenario's
 * one-line definition. Falls back to the generic SCENARIO_DEFINITIONS
 * when the brief is empty or the type can't be inferred.
 *
 * Phase 8: replace with /api/analyze that returns the same shape from
 * the Anthropic call so definitions can read directly from the model. */
type ProductType = "chatbot" | "ecommerce" | "fintech" | "social" | "generic";

const PRODUCT_DEFINITIONS: Record<ProductType, Record<ScenarioTag, string>> = {
  chatbot: {
    best: "Best case — users successfully resolved their query in the chat.",
    expected: "Expected case — users got a partial answer or needed a follow-up message.",
    worst: "Worst case — users abandoned at an early stage or didn't complete the chat query.",
    new: "New users — first-time users learning the chat interface; some bounce before sending.",
  },
  ecommerce: {
    best: "Best case — users completed checkout and confirmed the order.",
    expected: "Expected case — users browsed and added to cart but bounced before payment.",
    worst: "Worst case — users abandoned early after landing without engaging with products.",
    new: "New users — first-time visitors exploring the catalog; high bounce on cold start.",
  },
  fintech: {
    best: "Best case — users completed onboarding/KYC and made their first transaction.",
    expected: "Expected case — users finished sign-up but stalled before funding the wallet.",
    worst: "Worst case — users dropped during identity verification or bank linking.",
    new: "New users — first-time users unfamiliar with KYC; high drop on identity steps.",
  },
  social: {
    best: "Best case — users created a post or completed their core social action.",
    expected: "Expected case — users browsed the feed but didn't engage or post themselves.",
    worst: "Worst case — users abandoned during sign-up or before completing their profile.",
    new: "New users — first-time users learning the platform; many leave before posting.",
  },
  generic: SCENARIO_DEFINITIONS,
};

function detectProductType(context: string): ProductType {
  const lower = context.toLowerCase();
  if (/\b(chatbot|chat\s?bot|conversational|assistant|agent)\b/.test(lower)) return "chatbot";
  if (/\b(e-?commerce|shop|store|cart|checkout|retail|marketplace)\b/.test(lower)) return "ecommerce";
  if (/\b(fintech|banking|wallet|kyc|onboarding|deposit|crypto|finance)\b/.test(lower)) return "fintech";
  if (/\b(social|feed|post|community|profile|follow)\b/.test(lower)) return "social";
  return "generic";
}

export function deriveScenarioDefinitions(
  context: string
): Record<ScenarioTag, string> {
  return PRODUCT_DEFINITIONS[detectProductType(context)];
}

/**
 * buildInsights — derive scenario-specific insights from a ScenarioGraph.
 *
 * Phase 7f stub. The numbers and recommendations are deterministic from the
 * graph shape (node kinds, edge weights, drop-off branches) so a small
 * change in the scenarios produces visibly different insights without any
 * AI call. Phase 8 will replace this with real AI-generated insights from
 * the simulation API response.
 */

export interface ScenarioInsights {
  headline: string;
  /** Quick conversion estimate (% of users that hit a success terminal). */
  conversion: number;
  metrics: Record<FlowNodeKind, number>;
  totalNodes: number;
  topFriction?: { id: string; label: string };
  topDropoff?: { id: string; label: string; weight: number };
  recommendations: string[];
}

const HEADLINES: Record<ScenarioTag, string> = {
  expected: "A typical run — the funnel converts well but loses users at OTP and ID upload.",
  best: "Best case — friction smoothed, drop-offs recovered, conversion holds across the funnel.",
  worst: "Worst case — high effort accumulates and amplifies drop-offs at every gate.",
  new: "First-time users — drop off early before reaching the funnel's value moment.",
};

const RECOS: Record<ScenarioTag, string[]> = {
  expected: [
    "Pre-fill OTP from SMS auto-read to halve the friction window.",
    "Move ID upload behind a value moment (first balance shown) to lower abandonment.",
    "Surface a 'why we ask' tooltip on personal info to reduce hesitation.",
  ],
  best: [
    "Lock in the smoothed OTP flow as the new baseline.",
    "Promote the ID-after-deposit pattern across other onboarding surfaces.",
    "Add a celebratory micro-moment after first deposit to lift retention.",
  ],
  worst: [
    "Cap OTP retries to 3 and offer SMS fallback to escape the friction loop.",
    "Reduce required fields on personal info — name + DOB only.",
    "Add an ID-skip path with a '$10 cap until verified' gate.",
  ],
  new: [
    "Replace the splash screen with the first useful screen — markets list.",
    "Defer sign-up until the user taps a market for context.",
    "Show social proof (e.g., 'Join 50k investors') above the sign-up form.",
  ],
};

export function buildInsights(
  scenario: ScenarioTag,
  graph: ScenarioGraph
): ScenarioInsights {
  const metrics: Record<FlowNodeKind, number> = {
    step: 0,
    success: 0,
    friction: 0,
    dropoff: 0,
    hesitation: 0,
  };

  for (const n of graph.nodes as FlowNode[]) {
    metrics[n.data.kind] = (metrics[n.data.kind] ?? 0) + 1;
  }

  // First friction / dropoff in source order (good enough for 7f).
  const firstFriction = (graph.nodes as FlowNode[]).find((n) => n.data.kind === "friction");
  const firstDropoff = (graph.nodes as FlowNode[]).find((n) => n.data.kind === "dropoff");

  // Highest-weighted edge ending at a dropoff node — best proxy for "biggest leak".
  let topDropoffEdge: { id: string; label: string; weight: number } | undefined;
  if (firstDropoff) {
    const inbound = (graph.edges as FlowEdge[])
      .filter((e) => e.target === firstDropoff.id)
      .sort((a, b) => (b.data?.weight ?? 0) - (a.data?.weight ?? 0));
    const top = inbound[0];
    if (top) {
      topDropoffEdge = {
        id: firstDropoff.id,
        label: firstDropoff.data.label,
        weight: top.data?.weight ?? 1,
      };
    } else {
      topDropoffEdge = { id: firstDropoff.id, label: firstDropoff.data.label, weight: 1 };
    }
  }

  // Conversion: terminal successes / total non-step terminals (rough heuristic).
  const sourceIds = new Set((graph.edges as FlowEdge[]).map((e) => e.source));
  const terminals = (graph.nodes as FlowNode[]).filter((n) => !sourceIds.has(n.id));
  const successTerminals = terminals.filter((n) => n.data.kind === "success").length;
  const conversion =
    terminals.length === 0 ? 0 : Math.round((successTerminals / terminals.length) * 100);

  return {
    headline: HEADLINES[scenario],
    conversion,
    metrics,
    totalNodes: graph.nodes.length,
    topFriction: firstFriction
      ? { id: firstFriction.id, label: firstFriction.data.label }
      : undefined,
    topDropoff: topDropoffEdge,
    recommendations: RECOS[scenario],
  };
}

/* ─── Cumulative insights (combine all scenarios into one view) ────── */

export interface FunnelStep {
  /** Source node label (where users were). */
  from: string;
  /** Target node label (where they went). */
  to: string;
  /** % of users that took this transition (parsed from the edge label). */
  percent: number;
  /** Whether the target node is a drop-off / friction node. */
  isLeak: boolean;
}

export interface CumulativeInsights {
  /** Weighted overall success rate, % of users completing the goal. */
  successRate: number;
  /** Total simulated users (passed in from project config). */
  totalUsers: number;
  /** Distribution: count of users that experienced each scenario. */
  distribution: Array<{ tag: ScenarioTag; percent: number; users: number }>;
  /** One-line definition per scenario for the legend. */
  definitions: Record<ScenarioTag, string>;
  /** Step-by-step plain-English summary of the expected user journey. */
  summary: string;
  /** Aggregated friction + dropoff highlights across the expected flow. */
  topFriction?: { label: string };
  topDropoff?: { label: string };
  /** Three universal recommendations (deduped across scenarios). */
  recommendations: string[];
}

/** Parse a percent like "78%" → 78. Falls back to weight-based estimate. */
/** xyflow types Edge.label as ReactNode; only string labels carry the
 *  "NN%" payload that this module's heuristics rely on. */
function edgeLabelString(label: unknown): string | undefined {
  return typeof label === "string" ? label : undefined;
}

function parsePercent(label: string | undefined, weightFallback?: number): number {
  if (label) {
    const m = label.match(/(\d+(?:\.\d+)?)\s*%/);
    if (m) return Math.round(parseFloat(m[1]));
  }
  if (weightFallback !== undefined) return Math.min(100, weightFallback * 25);
  return 0;
}

/** Format an integer count with thousands separators. */
function fmt(n: number): string {
  return Math.round(n).toLocaleString();
}

/** Compose a plain-English funnel summary from the expected graph.
 *
 * Walks from the entry node forward, narrating drop-offs at each branching
 * point. Output reads like:
 *   "All 1,000 users started at Splash. 780 (78%) tapped Sign up CTA, the
 *    rest abandoned. 757 (97%) entered their email, but 22% bounced at OTP
 *    entry due to friction…"
 */
function composeSummary(graph: ScenarioGraph, totalUsers: number): string {
  const nodesById = new Map(graph.nodes.map((n) => [n.id, n as FlowNode]));
  const outgoing = new Map<string, FlowEdge[]>();
  for (const e of graph.edges as FlowEdge[]) {
    const list = outgoing.get(e.source) ?? [];
    list.push(e);
    outgoing.set(e.source, list);
  }

  const sourceIds = new Set((graph.edges as FlowEdge[]).map((e) => e.source));
  const targetIds = new Set((graph.edges as FlowEdge[]).map((e) => e.target));
  const entry = graph.nodes.find((n) => sourceIds.has(n.id) && !targetIds.has(n.id))
    ?? graph.nodes[0];
  if (!entry) return "No flow data yet.";

  const sentences: string[] = [];
  sentences.push(`All ${fmt(totalUsers)} users started at ${entry.data.label}.`);

  let currentId: string | undefined = entry.id;
  let remaining = totalUsers;
  const visited = new Set<string>();
  let steps = 0;
  const MAX_STEPS = 8;

  while (currentId && !visited.has(currentId) && steps < MAX_STEPS) {
    visited.add(currentId);
    const out: FlowEdge[] = (outgoing.get(currentId) ?? []).slice().sort(
      (a, b) =>
        parsePercent(edgeLabelString(b.label), b.data?.weight) -
        parsePercent(edgeLabelString(a.label), a.data?.weight)
    );
    if (out.length === 0) break;
    const main = out[0];
    const leaks = out.slice(1);
    const mainPct = parsePercent(edgeLabelString(main.label), main.data?.weight);
    const mainUsers = Math.round((mainPct / 100) * remaining);
    const mainTarget = nodesById.get(main.target);
    if (!mainTarget) break;

    if (leaks.length === 0) {
      sentences.push(
        `${fmt(mainUsers)} (${mainPct}%) reached ${mainTarget.data.label}.`
      );
    } else {
      const leakClauses = leaks.map((l) => {
        const t = nodesById.get(l.target);
        const pct = parsePercent(edgeLabelString(l.label), l.data?.weight);
        const verb =
          t?.data.kind === "dropoff"
            ? "abandoned at"
            : t?.data.kind === "friction"
              ? "got stuck at"
              : "branched to";
        return `${pct}% ${verb} ${t?.data.label ?? "an alt path"}`;
      });
      sentences.push(
        `${fmt(mainUsers)} (${mainPct}%) reached ${mainTarget.data.label}; ${leakClauses.join(", ")}.`
      );
    }

    remaining = mainUsers;
    currentId = main.target;
    steps += 1;
  }

  // Final note: success-terminal share.
  const tail = nodesById.get(currentId ?? "");
  if (tail?.data.kind === "success") {
    sentences.push(
      `${fmt(remaining)} ultimately completed the goal at ${tail.data.label}.`
    );
  }

  return sentences.join(" ");
}

/** Color band for the success-rate card background. */
export function successRateBand(rate: number): "good" | "moderate" | "poor" {
  if (rate >= 75) return "good";
  if (rate >= 40) return "moderate";
  return "poor";
}

export function buildCumulativeInsights(
  sim: ProjectSimulation,
  totalUsers: number,
  /** Optional project brief — when provided, scenario definitions are tailored
   *  to the detected product type (chatbot, e-commerce, fintech, etc.). */
  context: string = "",
  /** When provided (typically from /api/analyze), overrides the
   *  heuristic product-type scenario definitions. */
  definitionsOverride?: Record<ScenarioTag, string>
): CumulativeInsights {
  const tags: ScenarioTag[] = ["best", "expected", "worst", "new"];
  const cumulative = sim.cumulative;

  // Distribution: prefer model-supplied percents when present.
  const percentByTag: Record<ScenarioTag, number> =
    cumulative?.distribution ?? SCENARIO_DISTRIBUTION;
  const distribution = tags.map((tag) => ({
    tag,
    percent: percentByTag[tag],
    users: Math.round((percentByTag[tag] / 100) * totalUsers),
  }));

  // Success rate: prefer model output; otherwise weighted average from graphs.
  const successRate = cumulative
    ? Math.round(cumulative.successRate)
    : Math.round(
        tags.reduce((acc, tag) => {
          const conv = buildInsights(tag, sim.scenarios[tag]).conversion;
          return acc + (percentByTag[tag] * conv) / 100;
        }, 0)
      );

  const expectedGraph = sim.scenarios.expected;

  // Friction + dropoff: prefer model output for the expected scenario, else
  // derive from the graph.
  let topFriction: { label: string } | undefined;
  let topDropoff: { label: string } | undefined;
  if (cumulative) {
    const exp = cumulative.perScenario.expected;
    if (exp.topFriction[0]) topFriction = { label: exp.topFriction[0] };
    if (exp.topDropoff[0]) topDropoff = { label: exp.topDropoff[0] };
  } else {
    const expected = buildInsights("expected", expectedGraph);
    topFriction = expected.topFriction ? { label: expected.topFriction.label } : undefined;
    topDropoff = expected.topDropoff ? { label: expected.topDropoff.label } : undefined;
  }

  // Recommendations: prefer model output, capped at 3 for the panel.
  const recommendations = cumulative
    ? cumulative.recommendations.slice(0, 3)
    : Array.from(new Set(tags.flatMap((tag) => RECOS[tag].slice(0, 1)))).slice(0, 3);

  // Summary: prefer model output.
  const summary = cumulative?.summary ?? composeSummary(expectedGraph, totalUsers);

  return {
    successRate,
    totalUsers,
    distribution,
    definitions: definitionsOverride ?? deriveScenarioDefinitions(context),
    summary,
    topFriction,
    topDropoff,
    recommendations,
  };
}
