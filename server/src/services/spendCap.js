
import { SpendDay } from "../models/SpendDay.js";
import { config } from "../config.js";

const CAP_MICROS = Math.round(config.dailyCapUsd * 1_000_000);

/**
 * Reserves worst-case spend before the LLM call. Returns false if today's
 * total would exceed the cap. Reservations are never refunded, which
 * over-counts slightly. That is the safe direction.
 * @param {number} micros
 * @returns {Promise<boolean>}
 */
export async function reserveSpend(micros) {
  if (micros > CAP_MICROS) return false;
  const day = new Date().toISOString().slice(0, 10);

  try {
    await SpendDay.updateOne(
      { day },
      { $setOnInsert: { usdMicros: 0 } },
      { upsert: true },
    );
  } catch (err) {
    // 11000 = duplicate key: another request created today's row first. That's fine.
    const code = /** @type {{ code?: number }} */ (err)?.code;
    if (code !== 11000) throw err;
  }

  const res = await SpendDay.updateOne(
    { day, usdMicros: { $lte: CAP_MICROS - micros } },
    { $inc: { usdMicros: micros } },
  );
  return res.modifiedCount === 1;
}