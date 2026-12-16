// tests/report-privacy.test.js
import { describe, it, expect } from "vitest";
import { toPublicReport } from "../shared/engine/publicReport.js";
import { buildReport } from "../shared/engine/report.js";
import { CATALOG } from "../shared/catalog/index.js";
import { LeadSchema } from "../shared/schemas.js";

/** @type {import("../shared/types.js").WorkloadLine[]} */
const lines = [
  {
    id: "a",
    modelId: CATALOG[0].id,
    requestsPerMonth: 1000,
    inputTokens: 500,
    outputTokens: 100,
    task: "chat",
    quality: "good_enough",
    prefixShare: 0.2,
    batchShare: 0,
  },
];

describe("public report privacy", () => {
  it("22. public payload contains no email, company, or role fields", () => {
    const json = JSON.stringify(toPublicReport("abc123", buildReport(lines), lines));
    expect(json).not.toMatch(/email|company|role|@/i);
  });

  it("23. lead schema rejects a malformed email address", () => {
    expect(LeadSchema.safeParse({ kind: "report", email: "not-an-email" }).success).toBe(false);
  });

  it("24. lead schema accepts a report lead with no optional fields", () => {
    expect(
      LeadSchema.safeParse({ kind: "report", email: "a@example.com", reportId: "abc" }).success,
    ).toBe(true);
  });
});