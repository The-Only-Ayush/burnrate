// shared/catalog/index.js
import { MODELS } from "./models.js";

/**
 * The full catalog that the engine and the UI read from.
 * @type {import("../types.js").ModelPrice[]}
 */
export const CATALOG = MODELS;

/**
 * Look up a model by id. Throws if it doesn't exist, so a bad id fails loudly.
 * @param {string} id
 * @returns {import("../types.js").ModelPrice}
 */
export function findModel(id) {
  const m = CATALOG.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown model: ${id}`);
  return m;
}