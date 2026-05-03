import dagre from "dagre";
import type { FlowEdge, FlowNode } from "@/components/organisms/GraphCanvas/GraphCanvas.types";

/**
 * Approximate rendered size of a flow node card. Dagre needs explicit
 * dimensions to compute non-overlapping positions; the values here are
 * close enough to the real card geometry that ranksep/nodesep produce
 * comfortable gaps without measuring the DOM.
 *
 * Width covers worst-case card content: kind icon + label/sublabel
 * (long labels like "Onboarding Confusion" + sublabel) + the user-count
 * pill on the right. Ranksep is generous so edge labels (e.g. "30%")
 * have clear room between columns and don't collide with the cards.
 */
const NODE_WIDTH = 320;
const NODE_HEIGHT = 88;
const RANK_SEP = 160;
const NODE_SEP = 72;

/**
 * Compute deterministic left-to-right positions for a scenario graph.
 *
 * The /api/simulate endpoint returns model-suggested coordinates, but
 * those routinely overlap with adjacent node cards (especially on
 * branches). We discard the model coords and rely on Dagre instead.
 */
export function layoutScenarioGraph(
  nodes: FlowNode[],
  edges: FlowEdge[]
): FlowNode[] {
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: "LR", ranksep: RANK_SEP, nodesep: NODE_SEP });
  g.setDefaultEdgeLabel(() => ({}));

  for (const n of nodes) {
    g.setNode(n.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }
  for (const e of edges) {
    g.setEdge(e.source, e.target);
  }

  dagre.layout(g);

  return nodes.map((n) => {
    const { x, y } = g.node(n.id);
    return {
      ...n,
      position: { x: x - NODE_WIDTH / 2, y: y - NODE_HEIGHT / 2 },
    };
  });
}
