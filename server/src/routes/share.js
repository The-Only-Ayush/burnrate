// server/src/routes/share.js
import { Router } from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Report } from "../models/Report.js";
import { injectShareMeta } from "../lib/shareHtml.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const indexPath = path.resolve(here, "../../../client/dist/index.html");

const router = Router();

// Serves the built app's HTML for /r/<id> with that report's preview tags.
// If the client hasn't been built, the request falls through to the next handler.
router.get("/r/:id", async (req, res, next) => {
  try {
    const html = await fs.readFile(indexPath, "utf8");
    const doc = await Report.findOne({ publicId: req.params.id }).lean();
    const meta = doc ? { id: doc.publicId, annualSavings: doc.publicPayload.annualSavings } : null;
    res.type("html").send(injectShareMeta(html, meta));
  } catch (err) {
    if (/** @type {NodeJS.ErrnoException} */ (err).code === "ENOENT") return next();
    next(err);
  }
});

export default router;
