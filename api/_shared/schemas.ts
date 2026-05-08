import { z } from "zod";
import type {
  AnalyzeRequest,
  AnalyzeResponse,
  ChatRequest,
  ProductType,
  ScenarioTag,
  SimulateRequest,
} from "./types";

/**
 * Zod schemas for runtime validation in the edge handlers.
 *
 * The TS interfaces live in ./types.ts so the client app can `import type`
 * them without pulling zod into its module-resolution graph. The schemas
 * here intentionally `satisfies z.ZodType<TheTSType>` so the two stay in
 * lockstep — adding a field to types.ts breaks the schema until updated.
 */

/* ── Primitives ───────────────────────────────────────────────── */

export const ScenarioTagSchema = z.enum([
  "best",
  "expected",
  "worst",
  "new",
]) satisfies z.ZodType<ScenarioTag>;

export const FlowNodeKindSchema = z.enum([
  "step",
  "success",
  "friction",
  "dropoff",
  "hesitation",
]);

export const FlowNodeSchema = z.object({
  id: z.string(),
  type: z.literal("flow").optional(),
  position: z.object({ x: z.number(), y: z.number() }),
  data: z
    .object({
      kind: FlowNodeKindSchema,
      label: z.string(),
      sublabel: z.string().optional(),
    })
    .passthrough(),
});

export const FlowEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  label: z.string().optional(),
  data: z
    .object({
      weight: z.number().min(1).max(4).optional(),
      variant: z.enum(["solid", "dashed"]).optional(),
    })
    .passthrough()
    .optional(),
});

export const ScenarioGraphSchema = z.object({
  nodes: z.array(FlowNodeSchema),
  edges: z.array(FlowEdgeSchema),
});

/* ── /api/simulate ────────────────────────────────────────────── */

export const SimulateRequestSchema = z.object({
  projectId: z.string().min(1),
  brief: z.string().min(1).max(8000),
  refinements: z.array(z.string().max(2000)).max(40).optional(),
  totalUsers: z.number().int().positive().max(1_000_000).default(1000),
  priorRunSummary: z.string().max(4000).optional(),
}) satisfies z.ZodType<SimulateRequest>;

export const ScenarioInsightSchema = z.object({
  topFriction: z.array(z.string()).max(5),
  topDropoff: z.array(z.string()).max(5),
  conversion: z.number().min(0).max(100),
});

/** All four scenario tags must be present — use an explicit keyset
 *  rather than z.record() so the inferred type isn't Partial. */
const fourTags = <T extends z.ZodTypeAny>(value: T) =>
  z.object({
    best: value,
    expected: value,
    worst: value,
    new: value,
  });

/**
 * Trailing fields are optional in the schema because long scenario graphs
 * sometimes exhaust the token budget before the model writes them. The
 * handler fills in deterministic defaults (computed from the scenarios)
 * when any of `distribution / successRate / summary / insights` is
 * missing, so the UI never sees a half-populated response.
 */
export const SimulateResponseSchema = z.object({
  scenarios: fourTags(ScenarioGraphSchema),
  distribution: fourTags(z.number().min(0).max(100)).optional(),
  successRate: z.number().min(0).max(100).optional(),
  summary: z.string().optional(),
  insights: z
    .object({
      perScenario: fourTags(ScenarioInsightSchema).optional(),
      recommendations: z.array(z.string()).max(20).optional(),
    })
    .optional(),
});
// NOTE: schema is intentionally MORE permissive than the SimulateResponse
// interface — trailing fields are optional in the model output but the
// handler fills them in with defaults before responding. The wire response
// always matches SimulateResponse.

/* ── /api/chat ────────────────────────────────────────────────── */

export const ChatRoleSchema = z.enum(["user", "assistant"]);

export const ChatMessageSchema = z.object({
  role: ChatRoleSchema,
  content: z.string().min(1).max(4000),
});

export const ChatRequestSchema = z.object({
  projectId: z.string().min(1),
  brief: z.string().min(1).max(8000),
  messages: z.array(ChatMessageSchema).min(1).max(40),
}) satisfies z.ZodType<ChatRequest>;

/* ── /api/analyze ─────────────────────────────────────────────── */

export const AnalyzeRequestSchema = z.object({
  brief: z.string().min(1).max(8000),
}) satisfies z.ZodType<AnalyzeRequest>;

export const ProductTypeSchema = z.enum([
  "chatbot",
  "ecommerce",
  "fintech",
  "social",
  "generic",
]) satisfies z.ZodType<ProductType>;

export const AnalyzeResponseSchema = z.object({
  projectName: z.string().min(1).max(80),
  productType: ProductTypeSchema,
  scenarioDefinitions: fourTags(z.string().max(240)),
}) satisfies z.ZodType<AnalyzeResponse>;

/* ── Re-export TS types so server handlers keep one import surface ─ */
export type {
  AnalyzeRequest,
  AnalyzeResponse,
  ChatRequest,
  ChatMessage,
  ProductType,
  ScenarioTag,
  SimulateRequest,
  SimulateResponse,
} from "./types";
