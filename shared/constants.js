// shared/constants.js

/** Providers that the catalog must cover. */
export const PROVIDERS = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "meta-hosted",
];

/** @typedef {"chat"|"classification"|"summarisation"|"code"|"rag"|"agentic"} TaskType */
/** Task types a workload line can have. */
/** @type {[TaskType, ...TaskType[]]} */
export const TASKS = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
];

/** @typedef {"frontier"|"good_enough"|"cheapest"} Quality */
/** Quality requirements a user can pick for a workload line. */
/** @type {[Quality, ...Quality[]]} */
export const QUALITY = ["frontier", "good_enough", "cheapest"];

/**
 * The worst (highest-numbered) quality tier allowed for each requirement.
 * Tier 1 = frontier, 2 = strong, 3 = basic.
 * @type {Record<Quality, 1|2|3>}
 */
export const MAX_TIER = {
  frontier: 1,
  good_enough: 2,
  cheapest: 3,
};

/** Divisor for prices, which are quoted per 1,000,000 tokens. */
export const TOKENS_PER_M = 1_000_000;