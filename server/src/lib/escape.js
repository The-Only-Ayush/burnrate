// server/src/lib/escape.js

/**
 * Escapes the characters that are unsafe in HTML and SVG text or attributes.
 * @param {string} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, escapeChar);
}

/**
 * @param {string} c
 * @returns {string}
 */
function escapeChar(c) {
  switch (c) {
    case "&":
      return "&amp;";
    case "<":
      return "&lt;";
    case ">":
      return "&gt;";
    case '"':
      return "&quot;";
    case "'":
      return "&#39;";
    default:
      return c;
  }
}
