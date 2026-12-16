
import { describe, it, expect } from "vitest";
import { makeIntakeSchema } from "../shared/schemas.js";
import { CATALOG } from "../shared/catalog/index.js";

const schema = makeIntakeSchema(CATALOG.map((m) => m.id));

const valid = {
  lines: [{
    modelId: CATALOG[0].id, requestsPerMonth: 40000, inputTokens: 2000,
    outputTokens: 200, task: "chat", quality: "good_enough",
    prefixShare: 0.5, batchShare: 0, inferred: ["outputTokens"],
  }],
};

describe("intake output validation", () => {
  it("accepts a well-formed output", () => {
    expect(schema.safeParse(valid).success).toBe(true);
  });

  it("rejects invented models, negative tokens, and out-of-range shares", () => {
    const badModel = structuredClone(valid);
    badModel.lines[0].modelId = "made-up/model";
    expect(schema.safeParse(badModel).success).toBe(false);

    const negative = structuredClone(valid);
    negative.lines[0].inputTokens = -5;
    expect(schema.safeParse(negative).success).toBe(false);

    const badShare = structuredClone(valid);
    badShare.lines[0].prefixShare = 1.4;
    expect(schema.safeParse(badShare).success).toBe(false);
  });
});