// shared/engine/cost.js
import { TOKENS_PER_M } from "../constants.js";

/** Share of prefix reads served from the provider's cache. Assumption, see ARCHITECTURE.md. */
export const CACHE_HIT_RATE = 0.9;

/** Share of easy requests routed to a small model. Assumption, see ARCHITECTURE.md. */
export const EASY_REQUEST_SHARE = 0.3;

/** Meterline's flat committed-capacity discount, stated in the UI. */
export const COMMITTED_DISCOUNT = 0.2;

/**
 * Cost of one request in USD. Prices are per 1M tokens, so divide by TOKENS_PER_M.
 * Used for budget reservations and for per-request maths.
 * @param {import("../types.js").ModelPrice} m
 * @param {number} inputTok
 * @param {number} outputTok
 * @returns {number} USD per request
 */
export function costPerRequest(m, inputTok, outputTok) {
  return (inputTok * m.inPerM + outputTok * m.outPerM) / TOKENS_PER_M;
}

/**
 * Monthly cost with no optimisation applied.
 * @param {import("../types.js").ModelPrice} m
 * @param {import("../types.js").WorkloadLine} l
 * @returns {number} USD per month
 */
export function uncachedMonthly(m, l) {
  return costPerRequest(m, l.inputTokens, l.outputTokens) * l.requestsPerMonth;
}

/**
 * Monthly cost if the repeated prefix is cached.
 * The prefix is charged at a blend of cache reads (hits) and cache writes (misses).
 * Never returns more than the uncached cost.
 * @param {import("../types.js").ModelPrice} m
 * @param {import("../types.js").WorkloadLine} l
 * @returns {number} USD per month
 */
export function cachedMonthly(m, l) {
  const uncached = uncachedMonthly(m, l);
  if (m.cacheReadPerM === undefined || m.cacheWritePerM === undefined) return uncached;

  const prefixTok = l.inputTokens * l.prefixShare;
  const freshTok = l.inputTokens - prefixTok;
  const prefixPerM =
    CACHE_HIT_RATE * m.cacheReadPerM + (1 - CACHE_HIT_RATE) * m.cacheWritePerM;

  const perReq =
    (prefixTok * prefixPerM + freshTok * m.inPerM + l.outputTokens * m.outPerM) /
    TOKENS_PER_M;

  return Math.min(uncached, perReq * l.requestsPerMonth);
}

/**
 * Applies the batch discount to the share of traffic that can wait 24 hours.
 * @param {number} cost USD per month
 * @param {number} batchShare 0 to 1
 * @param {import("../types.js").ModelPrice} m
 * @returns {number} USD per month
 */
export function withBatch(cost, batchShare, m) {
  return cost * (1 - batchShare) + cost * batchShare * m.batchMultiplier;
}

/**
 * Applies Meterline's flat committed-capacity discount.
 * @param {number} cost USD per month
 * @returns {number} USD per month
 */
export function withCommitted(cost) {
  return cost * (1 - COMMITTED_DISCOUNT);
}