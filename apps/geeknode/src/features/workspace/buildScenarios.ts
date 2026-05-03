import type {
  FlowEdge,
  FlowNode,
  FlowNodeKind,
} from "@/components/organisms/GraphCanvas/GraphCanvas.types";
import type { ScenarioGraph } from "@/stores/simulation";
import type { ScenarioTag } from "@/stores/projects";

/**
 * buildScenarios — derive four visually distinct scenario graphs from one
 * base topology. This is a Phase 7c stub — Phase 8 replaces it with real
 * per-scenario graphs from the Anthropic edge function.
 *
 * Variants:
 *   • best     — optimistic path: drop-offs become successes, weights bumped
 *   • expected — base topology unchanged
 *   • worst    — pessimistic: more friction, drop-off weights amplified
 *   • new      — short-funnel slice: only the first 6 nodes (early-stage drop)
 */
export function buildScenarios(base: ScenarioGraph): Record<ScenarioTag, ScenarioGraph> {
  return {
    expected: base,
    best: buildBest(base),
    worst: buildWorst(base),
    new: buildNewUsers(base),
  };
}

/* ───────── helpers ───────── */

const cloneNode = (n: FlowNode, overrides?: Partial<FlowNode["data"]>): FlowNode => ({
  ...n,
  data: { ...n.data, ...(overrides ?? {}) },
});

const cloneEdge = (e: FlowEdge, overrides?: Partial<FlowEdge["data"]>): FlowEdge => ({
  ...e,
  data: { ...(e.data ?? {}), ...(overrides ?? {}) },
});

/** Best case — convert drop-offs to successes, boost main path weights. */
function buildBest(base: ScenarioGraph): ScenarioGraph {
  const nodes = base.nodes.map((n) => {
    if (n.data.kind === "dropoff") {
      return cloneNode(n, {
        kind: "success" as FlowNodeKind,
        sublabel: "Recovered",
      });
    }
    if (n.data.kind === "friction") {
      return cloneNode(n, {
        kind: "step" as FlowNodeKind,
        sublabel: "Smooth",
      });
    }
    return n;
  });
  const edges = base.edges.map((e) => {
    const w = e.data?.weight ?? 1.5;
    return cloneEdge(e, {
      weight: Math.min(4, w + 1),
      variant: "solid",
    });
  });
  return { nodes, edges };
}

/** Worst case — promote step → friction near key inflection, amplify drop-off paths. */
function buildWorst(base: ScenarioGraph): ScenarioGraph {
  const FRICTION_TARGETS = new Set(["n3", "n5", "n8"]); // email, personal info, bank
  const nodes = base.nodes.map((n) => {
    if (FRICTION_TARGETS.has(n.id) && n.data.kind === "step") {
      return cloneNode(n, {
        kind: "friction" as FlowNodeKind,
        sublabel: "High effort",
      });
    }
    return n;
  });
  const edges = base.edges.map((e) => {
    const targetIsDropoff = base.nodes.find((n) => n.id === e.target)?.data.kind === "dropoff";
    if (targetIsDropoff) {
      return cloneEdge(
        { ...e, label: e.label ? bumpPercent(String(e.label), +12) : e.label },
        { weight: 3, variant: "dashed" }
      );
    }
    const w = e.data?.weight ?? 1.5;
    return cloneEdge(e, { weight: Math.max(1, w - 0.5) });
  });
  return { nodes, edges };
}

/** New users — short funnel, only the first 6 nodes (early-stage attrition). */
function buildNewUsers(base: ScenarioGraph): ScenarioGraph {
  const KEEP = new Set(["n1", "n2", "n3", "n4", "n5", "n7"]);
  const nodes = base.nodes
    .filter((n) => KEEP.has(n.id))
    .map((n) => {
      if (n.id === "n7") {
        // Repurpose the existing drop-off node to represent first-time abandonment
        return cloneNode(n, { label: "Abandoned early", sublabel: "First-time users" });
      }
      return n;
    });
  const edges = base.edges
    .filter((e) => KEEP.has(e.source) && KEEP.has(e.target))
    .map((e) => cloneEdge(e));
  return { nodes, edges };
}

/** "78%" → "90%" with delta clamped to [0, 99]. */
function bumpPercent(label: string, delta: number): string {
  const m = label.match(/^(\d+)%$/);
  if (!m) return label;
  const next = Math.max(0, Math.min(99, parseInt(m[1], 10) + delta));
  return `${next}%`;
}
