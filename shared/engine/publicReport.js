

/**
 * Builds the only data a public report link may expose.
 * Email, company, and role are never passed in, so they can't leak from here.
 * @param {string} id
  * @param {ReturnType<typeof import("./report.js").buildReport>} report
 * @param {import("../types.js").WorkloadLine[]} lines
 */
export function toPublicReport(id, report, lines) {
  return {
    id,
    currentMonthly: report.currentMonthly,
    optimisedMonthly: report.optimisedMonthly,
    annualSavings: report.annualSavings,
    lines: report.lines.map((r, i) => ({
      current: { modelId: lines[i].modelId, monthly: r.baselineMonthly },
      recommendedModelId: r.target.id,
      savingsMonthly: r.baselineMonthly - r.optimisedMonthly,
      requestsPerMonth: lines[i].requestsPerMonth,
    })),
  };
}