
import { Router } from "express";
import crypto from "node:crypto";
import express from "express";
import { LinesSchema } from "../../../shared/schemas.js";
import { buildReport } from "../../../shared/engine/report.js";
import { toPublicReport } from "../../../shared/engine/publicReport.js";
import { Report } from "../models/Report.js";

const router = Router();

/** Saves a report. The server recomputes every total, so client numbers are ignored. */
router.post("/", express.json({ limit: "16kb" }), async (req, res, next) => {
  try {
    const parsed = LinesSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ ok: false, message: "Invalid workload." });
    }

    const lines = parsed.data.lines;
    const publicId = crypto.randomBytes(9).toString("base64url");
    const report = buildReport(lines);
    const publicPayload = toPublicReport(publicId, report, lines);

    await Report.create({ publicId, inputLines: lines, publicPayload });
    res.status(201).json({ ok: true, id: publicId });
  } catch (err) {
    next(err);
  }
});

/** Returns only the public payload. Emails and company names are never stored here. */
router.get("/:id", async (req, res, next) => {
  try {
    const doc = await Report.findOne({ publicId: req.params.id }).lean();
    if (!doc) return res.status(404).json({ ok: false, message: "Report not found." });
    res.json({ ok: true, report: doc.publicPayload });
  } catch (err) {
    next(err);
  }
});

export default router;