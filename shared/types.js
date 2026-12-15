/**
 * One model with its list prices and quality tiers.
 * @typedef {Object} ModelPrice
 * @property {string} id
 * @property {string} provider
 * @property {string} label
 * @property {"flagship"|"mid"|"small"} size
 * @property {number} inPerM               USD per 1M input tokens (list price).
 * @property {number} outPerM              USD per 1M output tokens (list price).
 * @property {number} [cacheReadPerM]      USD per 1M cached-prefix tokens. Omit if unsupported.
 * @property {number} [cacheWritePerM]     USD per 1M tokens written to cache. Omit if unsupported.
 * @property {number} batchMultiplier      e.g. 0.5 for a documented 50% batch discount.
 * @property {Record<string, 1|2|3>} tiers Task type to quality tier.
 * @property {string} priceSourceUrl       Official pricing page.
 * @property {string} tierSourceUrl        Benchmark or documentation supporting the tier.
 * @property {string} checkedOn            YYYY-MM-DD, the date you checked the price.
 */

/**
 * One line of a user's workload, e.g. "support bot on Model A".
 * @typedef {Object} WorkloadLine
 * @property {string} id
 * @property {string} modelId         Must match a catalog id.
 * @property {number} requestsPerMonth
 * @property {number} inputTokens     Average per request.
 * @property {number} outputTokens    Average per request.
 * @property {string} task            One of TASKS.
 * @property {"frontier"|"good_enough"|"cheapest"} quality
 * @property {number} prefixShare     0 to 1. Share of input that is a repeated prefix.
 * @property {number} batchShare      0 to 1. Share of requests that can wait 24h.
 * @property {string[]} [inferred]    Fields the intake step estimated, not read.
 */

export {};