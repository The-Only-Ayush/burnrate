
import { Resend } from "resend";
import { config } from "../config.js";

/**
 * Sends the saved-report link. If no Resend key is configured, it does nothing,
 * so the lead is still saved and the app keeps working locally.
 * @param {string} to
 * @param {string} link
 * @returns {Promise<boolean>} true if an email was sent
 */
export async function sendReportEmail(to, link) {
  if (!config.resendKey || !config.resendFrom) return false;
  const resend = new Resend(config.resendKey);
  await resend.emails.send({
    from: config.resendFrom,
    to,
    subject: "Your LLM cost report",
    text: `Here is your saved report: ${link}`,
  });
  return true;
}