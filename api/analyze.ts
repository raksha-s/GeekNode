import type Anthropic from "@anthropic-ai/sdk";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  AnalyzeRequestSchema,
  AnalyzeResponseSchema,
  type AnalyzeResponse,
} from "./_shared/schemas";
import {
  errorResponse,
  getAnthropic,
  getModel,
  jsonResponse,
  readJson,
} from "./_shared/anthropic";
import { requireAuth } from "./_shared/auth";

export const config = { maxDuration: 30 };

/**
 * POST /api/analyze
 *
 * Replaces the client-side heuristics in:
 *   apps/geeknode/src/features/new-project/RunningStep.ts (deriveProjectName)
 *   apps/geeknode/src/features/workspace/buildInsights.ts
 *     (detectProductType, deriveScenarioDefinitions)
 *
 * Request:  { brief }
 * Response: { projectName, productType, scenarioDefinitions }
 *
 * Forced tool-use ensures a JSON-shaped reply; zod validates the output.
 */

const SYSTEM_PROMPT = `You are GeekNode's brief analyser. Given a one-paragraph product brief, infer:
1. A short, human-friendly project name (2–4 words, Title Case, no quotes).
2. The product type — one of: chatbot, ecommerce, fintech, social, generic.
3. A one-line definition for each of the four scenario tags (best, expected, worst, new) tailored to the inferred product.

Return ONLY through the provided tool. No prose.`;

const RESPONSE_TOOL: Anthropic.Messages.Tool = {
  name: "return_analysis",
  description: "Return the analysis as a JSON payload.",
  input_schema: {
    type: "object",
    additionalProperties: false,
    required: ["projectName", "productType", "scenarioDefinitions"],
    properties: {
      projectName: { type: "string" },
      productType: {
        type: "string",
        enum: ["chatbot", "ecommerce", "fintech", "social", "generic"],
      },
      scenarioDefinitions: {
        type: "object",
        additionalProperties: false,
        required: ["best", "expected", "worst", "new"],
        properties: {
          best: { type: "string" },
          expected: { type: "string" },
          worst: { type: "string" },
          new: { type: "string" },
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

  let raw: unknown;
  try {
    raw = readJson(req);
  } catch (e) {
    return errorResponse(res, (e as Error).message, 400);
  }

  const parsed = AnalyzeRequestSchema.safeParse(raw);
  if (!parsed.success) return errorResponse(res, parsed.error.message, 400);

  let client;
  try {
    client = getAnthropic();
  } catch (e) {
    return errorResponse(res, (e as Error).message, 500);
  }

  let toolInput: unknown;
  try {
    const message = await client.messages.create({
      model: getModel(),
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      tools: [RESPONSE_TOOL],
      tool_choice: { type: "tool", name: RESPONSE_TOOL.name },
      messages: [{ role: "user", content: `Brief:\n${parsed.data.brief}` }],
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

  const validated = AnalyzeResponseSchema.safeParse(toolInput);
  if (!validated.success) {
    return errorResponse(
      res,
      `Model output failed schema validation: ${validated.error.message}`,
      502
    );
  }
  const response: AnalyzeResponse = validated.data;
  jsonResponse(res, response);
}
