// server/src/services/ogImage.js
import sharp from "sharp";
import { escapeHtml } from "../lib/escape.js";

/**
 * Draws a 1200x630 PNG card showing the annual savings figure.
 * @param {number} annualSavings
 * @returns {Promise<Buffer>}
 */
export async function renderOgPng(annualSavings) {
  const amount = `$${Math.round(annualSavings).toLocaleString("en-US")}`;
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#0b0f19"/>
  <text x="80" y="180" font-family="Arial, sans-serif" font-size="30" fill="#9aa4b2">Burnrate report</text>
  <text x="80" y="330" font-family="Arial, sans-serif" font-size="120" font-weight="700" fill="#ffffff">${escapeHtml(amount)}/year</text>
  <text x="80" y="410" font-family="Arial, sans-serif" font-size="38" fill="#ffffff">potential LLM savings</text>
  <text x="80" y="560" font-family="Arial, sans-serif" font-size="26" fill="#9aa4b2">See which cheaper models meet your bar</text>
</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}
