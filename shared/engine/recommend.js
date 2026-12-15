
import { CATALOG } from "../catalog/index.js";
import { MAX_TIER } from "../constants.js";
import { cachedMonthly, withBatch, withCommitted } from "./cost.js";

/** @typedef {import("../types.js").ModelPrice} ModelPrice */
/** @typedef {import("../types.js").WorkloadLine} WorkloadLine */
/**
 * @typedef {Object} RankedOption
 * @property {ModelPrice} model
 * @property {number} tier             Quality tier for this line's task.
 * @property {number} monthly          USD per month after caching, batch, and committed.
 */

/**
 * The k cheapest models that meet the line's quality requirement, cheapest first.
 * Uses the same levers as the engine, so the numbers agree with the results page.
 * @param {WorkloadLine} line
 * @param {ModelPrice[]} [catalog]
 * @param {number} [k]
 * @returns {RankedOption[]}
 */
export function rankOptions(line, catalog = CATALOG, k = 3) {
  const maxTier = MAX_TIER[line.quality];

  return catalog
    .filter((m) => (m.tiers[line.task] ?? 99) <= maxTier)
    .map((m) => ({
      model: m,
      tier: /** @type {number} */ (m.tiers[line.task]),
      monthly: withCommitted(withBatch(cachedMonthly(m, line), line.batchShare, m)),
    }))
    .sort((a, b) => a.monthly - b.monthly)
    .slice(0, k);
}