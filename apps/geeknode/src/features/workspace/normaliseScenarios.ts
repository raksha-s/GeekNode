import type { FlowEdge, FlowNode } from "@/components/organisms/GraphCanvas/GraphCanvas.types";
import type { ScenarioGraphPayload, ScenarioTag } from "@api/_shared/types";
import type { ScenarioGraph } from "@/stores/simulation";
import { layoutScenarioGraph } from "./layoutGraph";
import { attachUserCounts } from "./attachUserCounts";

/**
 * Coerce the wire-format scenario payloads from /api/simulate into the
 * strict xyflow types the simulation store expects.
 *
 * Two enrichment passes run at this boundary:
 *   1. `layoutScenarioGraph` — Dagre LR layout (model coords are noisy).
 *   2. `attachUserCounts` — stamp `data.users` so each node card shows
 *      how many of `totalUsers` reach it.
 *
 * Used by both `ProjectWorkspace.onResimulate` (post-mount re-runs) and
 * `RunningStep` (initial wizard simulation).
 */
export function normaliseScenarios(
  scenarios: Record<ScenarioTag, ScenarioGraphPayload>,
  totalUsers: number
): Record<ScenarioTag, ScenarioGraph> {
  const tags: ScenarioTag[] = ["best", "expected", "worst", "new"];
  const out = {} as Record<ScenarioTag, ScenarioGraph>;
  for (const tag of tags) {
    const g = scenarios[tag];
    const rawNodes = g.nodes.map((n) => ({ ...n, type: "flow" as const })) as FlowNode[];
    const edges = g.edges as FlowEdge[];
    const withCounts = attachUserCounts(rawNodes, edges, totalUsers);
    out[tag] = {
      nodes: layoutScenarioGraph(withCounts, edges),
      edges,
    };
  }
  return out;
}
