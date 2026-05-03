import type {
  FlowEdge,
  FlowNode,
} from "@/components/organisms/GraphCanvas/GraphCanvas.types";

/**
 * Parse "NN%" out of an edge label. Falls back to the edge's `weight`
 * (1–4, used by the local seed graphs which don't carry textual %), and
 * finally to 0. Mirrors `parsePercent` in `buildInsights.ts` but is
 * duplicated here so this helper has no cross-feature dependency.
 */
function parsePct(label: unknown, weight?: number): number {
  if (typeof label === "string") {
    const m = label.match(/(\d+(?:\.\d+)?)\s*%/);
    if (m) return parseFloat(m[1]);
  }
  if (weight !== undefined) return Math.min(100, weight * 25);
  return 0;
}

/**
 * Distribute `totalUsers` across the graph and stamp each node with the
 * number that pass through it. Walks from entry nodes (in-degree 0) in
 * BFS order, splitting each node's user count among its outgoing edges
 * proportional to their parsed percentages. When a node has no usable
 * edge metadata, its users are split evenly across children — that way
 * seed graphs (weight-based) and API graphs (label-based) both render.
 *
 * Cycles are handled by visiting each node at most once; downstream
 * cycle traffic is treated as terminal.
 */
export function attachUserCounts(
  nodes: FlowNode[],
  edges: FlowEdge[],
  totalUsers: number
): FlowNode[] {
  const inbound = new Map<string, FlowEdge[]>();
  const outbound = new Map<string, FlowEdge[]>();
  for (const e of edges) {
    if (!inbound.has(e.target)) inbound.set(e.target, []);
    inbound.get(e.target)!.push(e);
    if (!outbound.has(e.source)) outbound.set(e.source, []);
    outbound.get(e.source)!.push(e);
  }

  const counts = new Map<string, number>();
  const entries = nodes.filter((n) => !inbound.has(n.id));
  if (entries.length === 0) {
    return nodes.map((n) => ({ ...n, data: { ...n.data, users: 0 } }));
  }

  const perEntry = totalUsers / entries.length;
  for (const e of entries) counts.set(e.id, perEntry);

  // BFS in topological-ish order: each node visited once.
  const queue: string[] = entries.map((e) => e.id);
  const visited = new Set<string>();
  while (queue.length) {
    const id = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);

    const incoming = counts.get(id) ?? 0;
    const outs = outbound.get(id) ?? [];
    if (outs.length === 0) continue;

    const pcts = outs.map((e) => parsePct(e.label, e.data?.weight));
    const sum = pcts.reduce((a, b) => a + b, 0);
    outs.forEach((e, i) => {
      const share =
        sum > 0 ? (pcts[i] / sum) * incoming : incoming / outs.length;
      counts.set(e.target, (counts.get(e.target) ?? 0) + share);
      queue.push(e.target);
    });
  }

  return nodes.map((n) => ({
    ...n,
    data: { ...n.data, users: Math.round(counts.get(n.id) ?? 0) },
  }));
}
