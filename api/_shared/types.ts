/**
 * Pure TS contracts for the /api edge functions — zero runtime, zero deps.
 *
 * Split out from schemas.ts so the client app can `import type` from here
 * without dragging zod into its module-resolution graph (zod isn't
 * installed at the workspace root, so resolving it from the api/ folder
 * via the app's tsconfig include would otherwise fail).
 *
 * api/_shared/schemas.ts re-exports every type from this file so the
 * server side keeps a single import surface.
 */

/* ── Primitives ───────────────────────────────────────────────── */

export type ScenarioTag = "best" | "expected" | "worst" | "new";

export type FlowNodeKind =
  | "step"
  | "success"
  | "friction"
  | "dropoff"
  | "hesitation";

export interface FlowNodePayload {
  id: string;
  type?: "flow";
  position: { x: number; y: number };
  data: {
    kind: FlowNodeKind;
    label: string;
    sublabel?: string;
    [k: string]: unknown;
  };
}

export interface FlowEdgePayload {
  id: string;
  source: string;
  target: string;
  label?: string;
  data?: {
    weight?: number;
    variant?: "solid" | "dashed";
    [k: string]: unknown;
  };
}

export interface ScenarioGraphPayload {
  nodes: FlowNodePayload[];
  edges: FlowEdgePayload[];
}

/* ── /api/simulate ────────────────────────────────────────────── */

export interface SimulateRequest {
  projectId: string;
  brief: string;
  refinements?: string[];
  totalUsers?: number;
  priorRunSummary?: string;
}

export interface ScenarioInsight {
  topFriction: string[];
  topDropoff: string[];
  conversion: number;
}

export interface SimulateResponse {
  scenarios: Record<ScenarioTag, ScenarioGraphPayload>;
  distribution: Record<ScenarioTag, number>;
  successRate: number;
  summary: string;
  insights: {
    perScenario: Record<ScenarioTag, ScenarioInsight>;
    recommendations: string[];
  };
}

/* ── /api/chat ────────────────────────────────────────────────── */

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ChatRequest {
  projectId: string;
  brief: string;
  messages: ChatMessage[];
}

/* ── /api/analyze ─────────────────────────────────────────────── */

export type ProductType = "chatbot" | "ecommerce" | "fintech" | "social" | "generic";

export interface AnalyzeRequest {
  brief: string;
}

export interface AnalyzeResponse {
  projectName: string;
  productType: ProductType;
  scenarioDefinitions: Record<ScenarioTag, string>;
}
