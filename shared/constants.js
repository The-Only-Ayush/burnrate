

/** Providers that the catalog must cover. */
export const PROVIDERS = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "meta-hosted",
];

/** Task types a workload line can have. */
export const TASKS = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
];

/** Quality requirements a user can pick for a workload line. */
export const QUALITY = ["frontier", "good_enough", "cheapest"];

/**
 * The worst (highest-numbered) quality tier allowed for each requirement.
 * Tier 1 = frontier, 2 = strong, 3 = basic.
 */
export const MAX_TIER = {
  frontier: 1,
  good_enough: 2,
  cheapest: 3,
};

/** Divisor for prices, which are quoted per 1,000,000 tokens. */
export const TOKENS_PER_M = 1_000_000;