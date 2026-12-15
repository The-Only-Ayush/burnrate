
import { describe, it, expect } from "vitest";
import { CATALOG } from "../shared/catalog/index.js";
import { PROVIDERS } from "../shared/constants.js";

describe("catalog integrity", () => {
  it("covers every required provider", () => {
    const seen = new Set(CATALOG.map((m) => m.provider));
    for (const p of PROVIDERS) {
      expect(seen.has(p), `missing provider: ${p}`).toBe(true);
    }
  });

  it("has flagship, mid, and small models for each provider", () => {
    for (const p of PROVIDERS) {
      const sizes = new Set(CATALOG.filter((m) => m.provider === p).map((m) => m.size));
      expect(sizes, `${p} sizes`).toEqual(new Set(["flagship", "mid", "small"]));
    }
  });

  it("has no placeholder prices and every entry is sourced", () => {
    for (const m of CATALOG) {
      expect(m.inPerM, `${m.id} inPerM`).toBeGreaterThan(0);
      expect(m.outPerM, `${m.id} outPerM`).toBeGreaterThan(0);
      expect(m.priceSourceUrl).toMatch(/^https:\/\//);
      expect(m.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});