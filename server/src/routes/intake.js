// server/src/routes/intake.js
import { Router } from "express";
import express from "express";
import { z } from "zod";
import { findModel } from "../../../shared/catalog/index.js";
import { makeIntakeSchema } from "../../../shared/schemas.js";
import { costPerRequest } from "../../../shared/engine/cost.js";
import { callIntakeModel } from "../services/llm.js";
import { reserveSpend } from "../services/spendCap.js";
import { intakeLimiter } from "../middleware/ratelimit.js";

const router = Router();
const schema = makeIntakeSchema();
const Body = z.object({ text: z.string().trim().min(10).max(2000) });

/** Catalog id of the model the intake call runs on, used for worst-case pricing. */
const BUDGET_MODEL = findModel("anthropic/claude-haiku-5-5");
/** Generous bounds: the 2,000-character input plus the system prompt, and the max response. */
const MAX_INPUT_TOKENS = 1500;
const MAX_OUTPUT_TOKENS = 800;
const WORST_CASE_MICROS = Math.ceil(
  costPerRequest(BUDGET_MODEL, MAX_INPUT_TOKENS, MAX_OUTPUT_TOKENS) * 1_000_000,
);

/**
 * Every failure returns the same friendly message with a reason code,
 * so the UI can show the form and keep what the user typed.
 * @param {import("express").Response} res
 * @param {string} reason
 * @param {number} [status]
 */
function fallback(res, reason, status = 200) {
  return res.status(status).json({
    ok: false,
    reason,
    message: "We couldn't read that description. Please fill in the form instead. Nothing you typed is lost.",
  });
}

router.post("/", intakeLimiter, express.json({ limit: "4kb" }), async (req, res) => {
  const body = Body.safeParse(req.body);
  if (!body.success) return fallback(res, "invalid_input", 400);

  if (!(await reserveSpend(WORST_CASE_MICROS))) return fallback(res, "daily_cap", 503);

  try {
    const raw = await callIntakeModel(body.data.text);
    const parsed = schema.safeParse(raw);
    if (!parsed.success) return fallback(res, "invalid_output");
    return res.json({ ok: true, lines: parsed.data.lines });
  } catch {
    return fallback(res, "llm_error");
  }
});

export default router;