
import mongoose from "mongoose";

/** One document per UTC day. usdMicros is the reserved LLM spend in millionths of a dollar. */
const SpendDaySchema = new mongoose.Schema({
  day: { type: String, required: true, unique: true }, // YYYY-MM-DD
  usdMicros: { type: Number, default: 0 },
});

export const SpendDay = mongoose.model("SpendDay", SpendDaySchema);