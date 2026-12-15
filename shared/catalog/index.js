import { MODELS } from "./models.js";

/** The full catalog that the engine and the UI read from. */
export const CATALOG = MODELS;

/**
 * Look up a model by id. Throws if it doesn't exist, so a bad id fails loudly.
 /**  @param {string} id  
 /** @returns {import("./models.js").ModelPrice} 
 */
export function findModel(id) {
  const m = CATALOG.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown model: ${id}`);
  return m;
}