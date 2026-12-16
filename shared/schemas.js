
import { z } from "zod";
import { CATALOG } from "./catalog/index.js";
import { TASKS, QUALITY } from "./constants.js";

const CATALOG_IDS = new Set(CATALOG.map((m) => m.id));

/** One workload line as the user submits it through the form. */
export const LineSchema = z.object({
  id: z.string().min(1),
  modelId: z.string().refine((id) => CATALOG_IDS.has(id), "Unknown model"),
  requestsPerMonth: z.number().min(0).max(100_000_000),
  inputTokens: z.number().min(1).max(1_000_000),
  outputTokens: z.number().min(0).max(1_000_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITY),
  prefixShare: z.number().min(0).max(1),
  batchShare: z.number().min(0).max(1),
  inferred: z.array(z.string()).optional(),
});

/** A set of workload lines, between 1 and 5. */
export const LinesSchema = z.object({
  lines: z.array(LineSchema).min(1).max(5),
});

/**
 * Validates the LLM's intake output. The model id must be in the catalog,
 * so the LLM cannot invent a model. Values are integers or shares in range.
 * @param {string[]} [validModelIds]
 */
export function makeIntakeSchema(validModelIds = [...CATALOG_IDS]) {
  const ids = new Set(validModelIds);
  const IntakeLine = z.object({
    modelId: z.string(),
    requestsPerMonth: z.number().int().min(0).max(100_000_000),
    inputTokens: z.number().int().min(1).max(1_000_000),
    outputTokens: z.number().int().min(0).max(1_000_000),
    task: z.enum(TASKS),
    quality: z.enum(QUALITY),
    prefixShare: z.number().min(0).max(1),
    batchShare: z.number().min(0).max(1),
    inferred: z.array(z.string()).default([]),
  });
  return z
    .object({ lines: z.array(IntakeLine).min(1).max(5) })
    .refine((d) => d.lines.every((l) => ids.has(l.modelId)), {
      message: "Unknown modelId in intake output",
    });
}

/** Lead form submission. Company, role, and spend band are optional. */
export const LeadSchema = z.object({
  kind: z.enum(["report", "price_alert"]),
  email: z.string().trim().email().max(254),
  reportId: z.string().max(32).optional(),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  spendBand: z.enum(["<1k", "1k-5k", "5k-25k", "25k+"]).optional(),
});