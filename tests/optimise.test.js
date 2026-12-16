// tests/optimise.test.js
import { describe, it, expect } from "vitest";
import { CATALOG } from "../shared/catalog/index.js";
import { optimiseLine } from "../shared/engine/optimise.js";
import { cachedMonthly, uncachedMonthly } from "../shared/engine/cost.js";

/** @type {import("../shared/types.js").WorkloadLine} */
const support = {
  id: "support",
  modelId: CATALOG[0].id,
  requestsPerMonth: 40_000,
  inputTokens: 3000,
  outputTokens: 300,
  task: "chat",
  quality: "good_enough",
  prefixShare: 0.6,
  batchShare: 0.1,
};

/**
 * Returns the savings for one lever. Throws if the lever is missing,
 * so a broken pipeline fails here with a clear message.
 * @param {import("../shared/engine/optimise.js").LineResult} r
 * @param {string} name
 * @returns {number}
 */
function leverSavings(r, name) {
  const step = r.steps.find((s) => s.lever === name);
  if (!step) throw new Error(`Missing lever step: ${name}`);
  return step.savings;
}

describe("lever pipeline", () => {
  it("6. lever savings sum exactly to baseline minus optimised (no double-counting)", () => {
    const r = optimiseLine(support);
    const sum = r.steps.reduce((a, s) => a + s.savings, 0);
    expect(sum).toBeCloseTo(r.baselineMonthly - r.optimisedMonthly, 4);
  });

  it("7. caching is calculated on the recommended model, not the replaced one", () => {
    const r = optimiseLine(support);
    expect(leverSavings(r, "caching")).toBeCloseTo(
      uncachedMonthly(r.target, support) - cachedMonthly(r.target, support),
      4,
    );
  });

  it("8. frontier lines never route to a small model", () => {
    const r = optimiseLine({ ...support, quality: "frontier" });
    expect(r.router).toBeNull();
    expect(leverSavings(r, "routing")).toBe(0);
  });

  it("9. routing never raises cost", () => {
    const r = optimiseLine(support);
    expect(leverSavings(r, "routing")).toBeGreaterThanOrEqual(0);
  });

  it("10. zero-volume line yields zero baseline and no NaN", () => {
    const r = optimiseLine({ ...support, requestsPerMonth: 0 });
    expect(r.baselineMonthly).toBe(0);
    expect(Number.isNaN(r.optimisedMonthly)).toBe(false);
  });
});