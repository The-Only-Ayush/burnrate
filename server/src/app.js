// server/src/app.js
import express from "express";
import helmet from "helmet";
import intakeRouter from "./routes/intake.js";
import reportsRouter from "./routes/reports.js";
import leadsRouter from "./routes/leads.js";
import { errorHandler } from "./middleware/errors.js";

/**
 * Builds the Express app without starting it, so tests can import it
 * and call it with supertest.
 * @returns {import("express").Express}
 */
export function createApp() {
  const app = express();

  // Render sits behind a proxy. Trust one hop so rate limits see the real client IP.
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  // CSP is off for now. We tighten it during the Lighthouse step.
  app.use(helmet({ contentSecurityPolicy: false }));

  // Reject oversized request bodies before any route parses them.
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/intake", intakeRouter);
  app.use("/api/reports", reportsRouter);
  app.use("/api/leads", leadsRouter);

  app.use(errorHandler);
  return app;
}