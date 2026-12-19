// server/src/app.js
import express from "express";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import intakeRouter from "./routes/intake.js";
import reportsRouter from "./routes/reports.js";
import leadsRouter from "./routes/leads.js";
import ogRouter from "./routes/og.js";
import shareRouter from "./routes/share.js";
import { errorHandler } from "./middleware/errors.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(here, "../../client/dist");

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
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/intake", intakeRouter);
  app.use("/api/reports", reportsRouter);
  app.use("/api/leads", leadsRouter);
  app.use("/og", ogRouter);

  // Share pages get their own tags, so they come before the static files.
  app.use(shareRouter);
  app.use(express.static(clientDist, { index: false, maxAge: "1y" }));

  // Any other browser route gets the app shell. API paths are excluded
  // so unknown API routes still return a JSON-style 404.
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) return next();
    res.sendFile(path.join(clientDist, "index.html"), (err) => {
      if (err) next();
    });
  });

  app.use(errorHandler);
  return app;
}
