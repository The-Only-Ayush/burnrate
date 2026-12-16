
import { describe, it, expect } from "vitest";
import { Report } from "../server/src/models/Report.js";
import { Lead } from "../server/src/models/Lead.js";

describe("data models", () => {
  it("19. Report rejects a document missing its public id or payloads", () => {
    const err = new Report({}).validateSync();
    expect(err).toBeDefined();
    expect(err?.errors.publicId).toBeDefined();
    expect(err?.errors.inputLines).toBeDefined();
    expect(err?.errors.publicPayload).toBeDefined();
  });

  it("20. Lead rejects kinds other than report or price_alert", () => {
    const err = new Lead({ kind: "newsletter", email: "a@example.com" }).validateSync();
    expect(err?.errors.kind).toBeDefined();
  });

  it("21. Lead accepts a valid report lead without company or role", () => {
    const err = new Lead({ kind: "report", email: "a@example.com" }).validateSync();
    expect(err).toBeUndefined();
  });
});