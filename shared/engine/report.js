// shared/engine/report.js
import { CATALOG } from "../catalog/index.js";
import { optimiseLine } from "./optimise.js";

/** @typedef {import("../types.js").WorkloadLine} WorkloadLine */
/** @typedef {import("./optimise.js").LineResult} LineResult */
/**
 * @typedef {Object} Report
 * @property {LineResult[]} lines
 * @property {number} currentMonthly
 * @property {number} optimisedMonthly
 * @property {number} annualSavings
 * @property {{downgrade:number, caching:number, batch:number, routing:number, committed:number}} leverTotals
 */

/**
 * Runs the engine on every line and totals the results.
 * Totals are computed here, on the server, so the client never supplies them.
 * @param {WorkloadLine[]} lines
 *  * @param {import("../types.js").ModelPrice[]} [catalog]
 * @returns {Report}
 */
export function buildReport(lines, catalog = CATALOG) {
  const results = lines.map((l) => optimiseLine(l, catalog));

  const currentMonthly = results.reduce((sum, r) => sum + r.baselineMonthly, 0);
  const optimisedMonthly = results.reduce((sum, r) => sum + r.optimisedMonthly, 0);

  /** @type {Report["leverTotals"]} */
  const leverTotals = { downgrade: 0, caching: 0, batch: 0, routing: 0, committed: 0 };
  for (const r of results) {
    for (const s of r.steps) leverTotals[s.lever] += s.savings;
  }

  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    annualSavings: (currentMonthly - optimisedMonthly) * 12,
    leverTotals,
  };
}