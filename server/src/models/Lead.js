
import mongoose from "mongoose";

const LeadSchema = new mongoose.Schema({
  kind: { type: String, enum: ["report", "price_alert"], required: true },
  reportId: { type: String, default: null },
  email: { type: String, required: true, lowercase: true, trim: true },
  company: { type: String, default: null },
  role: { type: String, default: null },
  spendBand: { type: String, enum: ["<1k", "1k-5k", "5k-25k", "25k+"], default: null },
  createdAt: { type: Date, default: Date.now },
});

export const Lead = mongoose.model("Lead", LeadSchema);