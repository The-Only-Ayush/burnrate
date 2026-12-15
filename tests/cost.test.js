// tests/cost.test.js
import { describe, it, expect } from "vitest";
import {
  uncachedMonthly,
  cachedMonthly,
  withBatch,
  withCommitted,
  CACHE_HIT_RATE,
  COMMITTED_DISCOUNT,
} from "../shared/engine/cost.js";

/** @type {import("../shared/types.js").ModelPrice} */
const model = {
  id: "test/m",
  provider: "openai",
  label: "m",
  size: "mid",
  inPerM: 1,
  outPerM: 4,
  cacheReadPerM: 0.1,
  cacheWritePerM: 1.25,
  batchMultiplier: 0.5,
  tiers: { chat: 2 },
  priceSourceUrl: "https://example.com",
  tierSourceUrl: "https://example.com",
  checkedOn: "2026-01-01",
};

/** @type {import("../shared/types.js").WorkloadLine} */
const line = {
  id: "l1",
  modelId: "test/m",
  requestsPerMonth: 1_000_000,
  inputTokens: 1000,
  outputTokens: 100,
  task: "chat",
  quality: "good_enough",
  prefixShare: 0.5,
  batchShare: 0.2,
};

describe("cost primitives", () => {
  it("1. uncached monthly cost matches hand calculation", () => {
    // Per request: (1000 × 1 + 100 × 4) / 1e6 = 0.0014. × 1e6 requests = $1,400.
    expect(uncachedMonthly(model, line)).toBeCloseTo(1400, 6);
  });

  it("2. cached cost matches hand calculation and never exceeds uncached", () => {
    const prefixPerM = CACHE_HIT_RATE * 0.1 + (1 - CACHE_HIT_RATE) * 1.25;
    const perReq = (500 * prefixPerM + 500 * 1 + 100 * 4) / 1e6;
    expect(cachedMonthly(model, line)).toBeCloseTo(perReq * 1e6, 6);
    expect(cachedMonthly(model, line)).toBeLessThanOrEqual(uncachedMonthly(model, line));
  });

  it("3. a model with no provider caching gets no caching savings", () => {
    /** @type {import("../shared/types.js").ModelPrice} */
    const noCache = { ...model, cacheReadPerM: undefined, cacheWritePerM: undefined };
    expect(cachedMonthly(noCache, line)).toBe(uncachedMonthly(noCache, line));
  });

  it("4. batch with 0% share changes nothing; 100% share applies the multiplier", () => {
    expect(withBatch(1000, 0, model)).toBe(1000);
    expect(withBatch(1000, 1, model)).toBeCloseTo(500, 6);
  });

  it("5. committed discount is exactly 20% off", () => {
    expect(withCommitted(1000)).toBeCloseTo(1000 * (1 - COMMITTED_DISCOUNT), 6);
  });
});