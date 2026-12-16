// server/src/routes/leads.js
import { Router } from "express";
import express from "express";
import { LeadSchema } from "../../../shared/schemas.js";
import { Lead } from "../models/Lead.js";
import { Report } from "../models/Report.js";
import { leadLimiter } from "../middleware/ratelimit.js";
import { sendReportEmail } from "../services/email.js";
import { config } from "../config.js";

const router = Router();

router.post("/", leadLimiter, express.json({ limit: "4kb" }), async (req, res, next) => {
  try {
    const parsed = LeadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ ok: false, message: "Check your email address." });
    }
    const d = parsed.data;

    await Lead.create({ ...d, reportId: d.reportId ?? null });

    // Only email a link to a report that exists.
    if (d.kind === "report" && d.reportId) {
      const exists = await Report.exists({ publicId: d.reportId });
      if (exists) await sendReportEmail(d.email, `${config.appUrl}/r/${d.reportId}`);
    }

    res.status(201).json({ ok: true, message: "Saved. Check your inbox." });
  } catch (err) {
    next(err);
  }
});

export default router;