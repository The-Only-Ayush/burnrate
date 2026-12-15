
import { describe, it, expect } from "vitest";
import { rankOptions } from "../shared/engine/recommend.js";
import { MAX_TIER } from "../shared/constants.js";
import { CATALOG } from "../shared/catalog/index.js";

/** @type {import("../shared/types.js").WorkloadLine} */
const line = {
  id: "x",
  modelId: CATALOG[0].id,
  requestsPerMonth: 10_000,
  inputTokens: 1000,
  outputTokens: 200,
  task: "chat",
  quality: "good_enough",
  prefixShare: 0,
  batchShare: 0,
};

describe("rankOptions", () => {
  it("returns at most three options in ascending cost order", () => {
    const opts = rankOptions(line);
    expect(opts.length).toBeLessThanOrEqual(3);
    for (let i = 1; i < opts.length; i++) {
      expect(opts[i].monthly).toBeGreaterThanOrEqual(opts[i - 1].monthly);
    }
  });

  it("only includes models that meet the quality tier", () => {
    const frontier = { ...line, quality: /** @type {const} */ ("frontier") };
    for (const o of rankOptions(frontier)) {
      expect(o.tier).toBeLessThanOrEqual(MAX_TIER.frontier);
    }
  });
});