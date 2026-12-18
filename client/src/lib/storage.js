
import { LinesSchema } from "../../../shared/schemas.js";

const KEY = "burnrate.lines.v1";

/**
 * Loads saved workload lines. Returns an empty array if nothing is saved
 * or the saved data is corrupt, so a bad value never breaks the page.
 * @returns {import("../../../shared/types.js").WorkloadLine[]}
 */
export function loadLines() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = LinesSchema.safeParse({ lines: JSON.parse(raw) });
    return parsed.success ? parsed.data.lines : [];
  } catch {
    localStorage.removeItem(KEY);
    return [];
  }
}

/**
 * Saves the lines. Storage may be full or disabled, so failures are ignored
 * and the form keeps working in memory.
 * @param {import("../../../shared/types.js").WorkloadLine[]} lines
 */
export function saveLines(lines) {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Persistence is a convenience, not a requirement.
  }
}