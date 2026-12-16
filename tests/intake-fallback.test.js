
import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

vi.mock("../server/src/services/spendCap.js", () => ({
  reserveSpend: vi.fn(async () => true),
}));
vi.mock("../server/src/services/llm.js", () => ({
  callIntakeModel: vi.fn(),
}));

const { createApp } = await import("../server/src/app.js");
const { callIntakeModel } = await import("../server/src/services/llm.js");
const { reserveSpend } = await import("../server/src/services/spendCap.js");

const app = createApp();
const text = "We run a support bot on GPT-4 class models, about 40k chats a month.";

describe("intake fallback behaviour", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns a fallback, not a server error, when the model output is invalid", async () => {
    vi.mocked(callIntakeModel).mockResolvedValue("not a valid intake object");
    const res = await request(app).post("/api/intake").send({ text });
    expect(res.body.ok).toBe(false);
    expect(res.body.reason).toBe("invalid_output");
  });

  it("returns a fallback when the provider call fails", async () => {
    vi.mocked(callIntakeModel).mockRejectedValue(new Error("timeout"));
    const res = await request(app).post("/api/intake").send({ text });
    expect(res.body).toMatchObject({ ok: false, reason: "llm_error" });
  });

  it("never calls the LLM when today's spend cap is reached", async () => {
    vi.mocked(reserveSpend).mockResolvedValueOnce(false);
    const res = await request(app).post("/api/intake").send({ text });
    expect(res.body.reason).toBe("daily_cap");
    expect(callIntakeModel).not.toHaveBeenCalled();
  });
});