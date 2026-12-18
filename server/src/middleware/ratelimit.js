
import {rateLimit} from "express-rate-limit";

const HOUR = 60 * 60 * 1000;

/** 5 intake requests per hour per IP. Stops one visitor from burning the LLM budget. */
export const intakeLimiter = rateLimit({
  windowMs: HOUR,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { ok: false, reason: "rate_limited", message: "Too many requests. Fill in the form instead." },
});

/** 10 lead submissions per hour per IP. */
export const leadLimiter = rateLimit({
  windowMs: HOUR,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { ok: false, message: "Too many attempts. Try again later." },
});