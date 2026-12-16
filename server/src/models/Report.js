
import mongoose from "mongoose";

const ReportSchema = new mongoose.Schema({
  // Random, unguessable id used in the public URL (/r/:publicId).
  publicId: { type: String, required: true, unique: true, index: true },
  // Private: the user's inputs. Never returned by the public endpoint.
    inputLines: { type: mongoose.Schema.Types.Mixed, required: true },
  // Public: the only data a shared link may expose.
  publicPayload: { type: Object, required: true },
  createdAt: { type: Date, default: Date.now },
});

export const Report = mongoose.model("Report", ReportSchema);