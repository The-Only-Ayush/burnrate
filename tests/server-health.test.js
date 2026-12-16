// tests/server-health.test.js
import { describe, it, expect } from "vitest";
import express from "express";
import request from "supertest";
import { createApp } from "../server/src/app.js";
import { errorHandler } from "../server/src/middleware/errors.js";

describe("server basics", () => {
  it("17. health route responds without a database connection", async () => {
    const res = await request(createApp()).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it("18. unknown errors return a generic message, not a stack trace", async () => {
    // Build a tiny app where the throwing route sits before the error handler,
    // as real routes do.
    const app = express();
    app.get("/boom", () => {
      throw new Error("secret internal detail");
    });
    app.use(errorHandler);

    const res = await request(app).get("/boom");
    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toContain("secret internal detail");
  });
});