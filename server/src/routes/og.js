// server/src/routes/og.js
import { Router } from "express";
import { Report } from "../models/Report.js";
import { renderOgPng } from "../services/ogImage.js";

const router = Router();

// Mounted at /og. Matches /og/<id>.png. The route captures the whole filename
// and strips the extension, because Express 5 doesn't allow ":id.png" patterns.
router.get("/:file", async (req, res, next) => {
  try {
    const id = req.params.file.replace(/\.png$/, "");
    const doc = await Report.findOne({ publicId: id }).lean();
    const annual = doc ? doc.publicPayload.annualSavings : 0;
    const png = await renderOgPng(annual);
    res.type("png").set("Cache-Control", "public, max-age=86400").send(png);
  } catch (err) {
    next(err);
  }
});

export default router;
