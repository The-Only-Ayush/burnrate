// server/src/lib/shareHtml.js
import { config } from "../config.js";
import { escapeHtml } from "./escape.js";

/**
 * Writes the report's title, description, and preview tags into the built index.html.
 * Returns the HTML unchanged when there's no report to describe.
 * @param {string} html
 * @param {{ id: string, annualSavings: number } | null} report
 * @returns {string}
 */
export function injectShareMeta(html, report) {
  if (!report) return html;

  const savings = Math.round(report.annualSavings).toLocaleString("en-US");
  const title = `Burnrate: could save $${savings}/year on LLM spend`;
  const description = "See which cheaper models meet the same quality bar, and the levers behind the savings.";
  const url = `${config.appUrl}/r/${report.id}`;
  const image = `${config.appUrl}/og/${report.id}.png`;

  const tags = `
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(url)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />`;

  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace("</head>", `${tags}\n  </head>`);
}
