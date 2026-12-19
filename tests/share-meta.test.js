
import { describe, it, expect } from "vitest";
import { injectShareMeta } from "../server/src/lib/shareHtml.js";

const page = "<html><head><title>Burnrate</title></head><body></body></html>";

describe("share page meta tags", () => {
  it("31. inserts the savings figure and an absolute preview image URL", () => {
    const html = injectShareMeta(page, { id: "abc123", annualSavings: 12345.6 });
    expect(html).toContain("$12,346/year");
    expect(html).toMatch(/og:image" content="https?:\/\/[^"]+\/og\/abc123\.png"/);
    expect(html).toContain('twitter:card" content="summary_large_image"');
  });

  it("32. escapes HTML in injected values and leaves the page unchanged when no report exists", () => {
    expect(injectShareMeta(page, null)).toBe(page);
    const html = injectShareMeta(page, { id: '"><script>x</script>', annualSavings: 1 });
    expect(html).not.toContain("<script>x</script>");
  });
});