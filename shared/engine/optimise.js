
import { CATALOG } from "../catalog/index.js";
import { MAX_TIER } from "../constants.js";
import {
  uncachedMonthly,
  cachedMonthly,
  withBatch,
  withCommitted,
  EASY_REQUEST_SHARE,
} from "./cost.js";

/** @typedef {import("../types.js").ModelPrice} ModelPrice */
/** @typedef {import("../types.js").WorkloadLine} WorkloadLine */
/** @typedef {"downgrade"|"caching"|"batch"|"routing"|"committed"} LeverName */
/** @typedef {{ lever: LeverName, savings: number }} LeverStep */
/**
 * @typedef {Object} LineResult
 * @property {string} lineId
 * @property {number} baselineMonthly     Current model, no levers.
 * @property {number} optimisedMonthly    After all levers.
 * @property {ModelPrice} target          Recommended primary model.
 * @property {ModelPrice|null} router     Small model for easy requests, or null.
 * @property {LeverStep[]} steps          In application order. Sums to baseline minus optimised.
 */

/**
 * @param {ModelPrice[]} catalog
 * @param {string} id
 * @returns {ModelPrice}
 */
function getModel(catalog, id) {
  const m = catalog.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown model: ${id}`);
  return m;
}

/**
 * True if the model's tier for this line's task meets the quality requirement.
 * A model with no tier for the task never qualifies.
 * @param {ModelPrice} m
 * @param {WorkloadLine} line
 */
export function meetsQuality(m, line) {
  return (m.tiers[line.task] ?? 99) <= MAX_TIER[line.quality];
}

/**
 * @param {ModelPrice[]} models
 * @param {WorkloadLine} line
 * @returns {ModelPrice}
 */
function cheapest(models, line) {
  return models.reduce((best, m) =>
    uncachedMonthly(m, line) < uncachedMonthly(best, line) ? m : best,
  );
}

/**
 * Recommended primary model: the cheapest model (list price, no caching)
 * that meets the quality requirement. This includes the current model,
 * so the downgrade lever can be zero.
 * @param {WorkloadLine} line
 * @param {ModelPrice[]} [catalog]
 * @returns {ModelPrice}
 */
export function pickDowngrade(line, catalog = CATALOG) {
  const candidates = catalog.filter((m) => meetsQuality(m, line));
  if (candidates.length === 0) {
    throw new Error(`No model meets "${line.quality}" for task "${line.task}"`);
  }
  return cheapest(candidates, line);
}

/**
 * Cheapest model that can handle easy requests (tier 3 or better for this task).
 * Lines that must stay frontier never route down.
 * @param {WorkloadLine} line
 * @param {ModelPrice[]} [catalog]
 * @returns {ModelPrice|null}
 */
export function pickRouter(line, catalog = CATALOG) {
  if (line.quality === "frontier") return null;
  const candidates = catalog.filter((m) => (m.tiers[line.task] ?? 99) <= 3);
  if (candidates.length === 0) return null;
  return cheapest(candidates, line);
}

/**
 * Runs the five levers in order and returns the result for one line.
 * @param {WorkloadLine} line
 * @param {ModelPrice[]} [catalog]
 * @returns {LineResult}
 */
export function optimiseLine(line, catalog = CATALOG) {
  const current = getModel(catalog, line.modelId);
  const target = pickDowngrade(line, catalog);
  const picked = pickRouter(line, catalog);
  // Routing to the same model as the target saves nothing, so treat it as no router.
  const router = picked && picked.id !== target.id ? picked : null;

  // 1. Downgrade: move from the current model to the recommended one (uncached).
  const baseline = uncachedMonthly(current, line);
  const afterDowngrade = uncachedMonthly(target, line);

  // 2. Caching: applied to the recommended model, never the replaced one.
  const afterCaching = cachedMonthly(target, line);

  // 3. Batch: the share of traffic that can wait gets the batch multiplier.
  const afterBatch = withBatch(afterCaching, line.batchShare, target);

  // 4. Routing: easy requests go to the small model. Never raises cost.
  let afterRouting = afterBatch;
  if (router) {
    const routedCost = uncachedMonthly(router, line) * EASY_REQUEST_SHARE;
    const keptCost = afterBatch * (1 - EASY_REQUEST_SHARE);
    afterRouting = Math.min(afterBatch, routedCost + keptCost);
  }

  // 5. Committed: Meterline's flat discount on the final figure.
  const optimised = withCommitted(afterRouting);

  return {
    lineId: line.id,
    baselineMonthly: baseline,
    optimisedMonthly: optimised,
    target,
    router,
    steps: [
      { lever: "downgrade", savings: baseline - afterDowngrade },
      { lever: "caching", savings: afterDowngrade - afterCaching },
      { lever: "batch", savings: afterCaching - afterBatch },
      { lever: "routing", savings: afterBatch - afterRouting },
      { lever: "committed", savings: afterRouting - optimised },
    ],
  };
}