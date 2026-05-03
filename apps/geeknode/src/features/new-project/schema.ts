import { z } from "zod";

export const contextSchema = z.object({
  context: z
    .string()
    .trim()
    .min(20, "Describe the project in at least 20 characters so the simulator has something to work with."),
  figmaUrl: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) => !v || /^https?:\/\/(www\.)?figma\.com\//i.test(v),
      "Paste a figma.com URL or leave this empty."
    ),
});

export type ContextFormValues = z.infer<typeof contextSchema>;

export const configSchema = z.object({
  deviceType: z.enum(["mobile", "tablet", "desktop"]),
  userCount: z.number().int().min(100).max(100_000),
  global: z.boolean(),
  regions: z.array(z.string()),
  personas: z.array(z.string()).min(1, "Pick at least one persona."),
  intent: z.string().optional(),
  accessibilityAware: z.boolean(),
  trafficMix: z.enum(["organic", "paid", "mixed"]).optional(),
});

export type ConfigFormValues = z.infer<typeof configSchema>;
