
import { config } from "../config.js";
import { INTAKE_SYSTEM_PROMPT } from "./prompts.js";

const TIMEOUT_MS = 8000;

/**
 * Calls the model and returns the parsed JSON. Throws on a missing key,
 * an HTTP error, a timeout, or invalid JSON. The route decides how to fall back.
 * @param {string} userText
 * @returns {Promise<unknown>}
 */
export async function callIntakeModel(userText) {
  if (!config.anthropicKey) throw new Error("LLM not configured");

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      "content-type": "application/json",
      "x-api-key": config.anthropicKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: config.intakeModelId,
      max_tokens: 800,
      system: INTAKE_SYSTEM_PROMPT,
      messages: [{ role: "user", content: `<user_input>${userText}</user_input>` }],
    }),
  });
  if (!res.ok) throw new Error(`LLM HTTP ${res.status}`);

  const data = await res.json();
  const text = data.content?.find((/** @type {{type: string}} */ b) => b.type === "text")?.text ?? "";
  return JSON.parse(text);
}