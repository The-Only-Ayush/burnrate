
import { describe, it, expect } from "vitest";
import { buildReport } from "../shared/engine/report.js";
import { CATALOG } from "../shared/catalog/index.js";

/** @type {import("../shared/types.js").WorkloadLine[]} */
const lines = [
  {
    id: "a",
    modelId: CATALOG[0].id,
    requestsPerMonth: 40_000,
    inputTokens: 3000,
    outputTokens: 300,
    task: "chat",
    quality: "good_enough",
    prefixShare: 0.6,
    batchShare: 0.1,
  },
  {
    id: "b",
    modelId: CATALOG[0].id,
    requestsPerMonth: 5_000,
    inputTokens: 800,
    outputTokens: 50,
    task: "classification",
    quality: "cheapest",
    prefixShare: 0,
    batchShare: 0.5,
  },
];

describe("buildReport", () => {
  it("totals match the sum of line results", () => {
    const r = buildReport(lines);
    const current = r.lines.reduce((s, l) => s + l.baselineMonthly, 0);
    const optimised = r.lines.reduce((s, l) => s + l.optimisedMonthly, 0);
    expect(r.currentMonthly).toBeCloseTo(current, 4);
    expect(r.optimisedMonthly).toBeCloseTo(optimised, 4);
    expect(r.annualSavings).toBeCloseTo((current - optimised) * 12, 4);
  });

  it("lever totals add up to total savings", () => {
    const r = buildReport(lines);
    const leverSum = Object.values(r.leverTotals).reduce((a, b) => a + b, 0);
    expect(leverSum).toBeCloseTo(r.currentMonthly - r.optimisedMonthly, 4);
  });
});