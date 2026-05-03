import type { Edge, Node } from "@xyflow/react";

export type FlowNodeKind = "step" | "success" | "friction" | "dropoff" | "hesitation";

export interface FlowNodeData extends Record<string, unknown> {
  kind: FlowNodeKind;
  label: string;
  sublabel?: string;
  /**
   * Estimated number of users that pass through this node, derived from
   * `totalUsers` and the upstream edge percentages. Populated by
   * `attachUserCounts()` at the same boundary as auto-layout. Optional so
   * pre-existing fixtures (e.g. Storybook stories) keep rendering without
   * the count badge.
   */
  users?: number;
}

export type FlowNode = Node<FlowNodeData, "flow">;

export interface FlowEdgeData extends Record<string, unknown> {
  weight?: number; // 1..4 — drives stroke thickness
  variant?: "solid" | "dashed";
}

export type FlowEdge = Edge<FlowEdgeData>;

export interface GraphCanvasProps {
  /** Ordered list of nodes. Positions are absolute (pre-laid-out). */
  nodes: FlowNode[];
  /** Edges between nodes. */
  edges: FlowEdge[];
  /**
   * When true, the graph is shown with an "Outdated" badge and the canvas
   * is dimmed to indicate the simulation is stale relative to current
   * inputs (chat / config / files have changed since the last run).
   */
  outdated?: boolean;
  /**
   * When true, an overlay covers the canvas with a "Simulating…" indicator.
   * Used during re-simulation. Takes visual precedence over `outdated`.
   */
  loading?: boolean;
  /** Optional className for the wrapper. */
  className?: string;
  /** ARIA label for the canvas region. Defaults to "User flow graph". */
  ariaLabel?: string;
}
