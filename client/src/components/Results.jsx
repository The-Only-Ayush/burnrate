// client/src/components/Results.jsx
import { buildReport } from "../../../shared/engine/report.js";
import { findModel } from "../../../shared/catalog/index.js";

/** @param {number} n */
const usd = (n) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** @param {{ lines: import("../../../shared/types.js").WorkloadLine[] }} props */
export default function Results({ lines }) {
  const report = buildReport(lines);

  return (
    <section aria-labelledby="results-heading" className="space-y-6">
      <h2 id="results-heading" className="text-2xl font-bold">Your results</h2>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-600">Current monthly spend</p>
          <p className="text-3xl font-bold">{usd(report.currentMonthly)}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-600">Optimised monthly spend</p>
          <p className="text-3xl font-bold">{usd(report.optimisedMonthly)}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-600">Potential annual savings</p>
          <p className="text-3xl font-bold text-emerald-700">{usd(report.annualSavings)}</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <caption className="p-3 text-left font-semibold">Per-line breakdown</caption>
          <thead className="bg-slate-100">
            <tr>
              <th scope="col" className="p-2">Line</th>
              <th scope="col" className="p-2">Current model</th>
              <th scope="col" className="p-2">Recommended</th>
              <th scope="col" className="p-2">Savings per month</th>
            </tr>
          </thead>
          <tbody>
            {report.lines.map((r, i) => (
              <tr key={r.lineId} className="border-t border-slate-200">
                <td className="p-2">Line {i + 1}</td>
                <td className="p-2">{findModel(lines[i].modelId).label}</td>
                <td className="p-2">{r.target.label}</td>
                <td className="p-2">{usd(r.baselineMonthly - r.optimisedMonthly)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}