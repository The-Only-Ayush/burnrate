// server/src/config.js

/**
 * Reads a numeric env var, falling back to a default when it's unset or empty.
 * @param {string|undefined} value
 * @param {number} fallback
 * @returns {number}
 */
function num(value, fallback) {
  return value === undefined || value === "" ? fallback : Number(value);
}

/** All server settings in one place. Secrets come from env vars, never from code. */
export const config = {
  port: num(process.env.PORT, 4000),
  mongoUri: process.env.MONGODB_URI ?? "",
  anthropicKey: process.env.ANTHROPIC_API_KEY ?? "",
    intakeModelId: process.env.INTAKE_MODEL_ID ?? "claude-haiku-5-5",
  dailyCapUsd: num(process.env.INTAKE_DAILY_CAP_USD, 4),
  resendKey: process.env.RESEND_API_KEY ?? "",
  resendFrom: process.env.RESEND_FROM ?? "",
  appUrl: process.env.APP_URL ?? "http://localhost:5173",
};