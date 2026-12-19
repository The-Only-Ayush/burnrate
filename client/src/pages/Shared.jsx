
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getJson } from "../api.js";

/** @param {number} n */
const usd = (n) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function Shared() {
  const { id } = useParams();
  const [state, setState] = useState({ loading: true, report: /** @type {any} */ (null), error: "" });

  useEffect(() => {
    let cancelled = false;
    getJson(`/api/reports/${id}`).then(({ data }) => {
      if (cancelled) return;
      if (data.ok) setState({ loading: false, report: data.report, error: "" });
      else setState({ loading: false, report: null, error: data.message ?? "Report not found." });
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (state.loading) return <main className="p-6">Loading report...</main>;
  if (!state.report) return <main className="p-6"><p role="alert">{state.error}</p></main>;

  const r = state.report;
  return (
    <main className="mx-auto max-w-4xl space-y-8 p-6">
      <h1 className="text-3xl font-bold">LLM cost report</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-600">Current monthly spend</p>
          <p className="text-3xl font-bold">{usd(r.currentMonthly)}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-600">Optimised monthly spend</p>
          <p className="text-3xl font-bold">{usd(r.optimisedMonthly)}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-600">Potential annual savings</p>
          <p className="text-3xl font-bold text-emerald-700">{usd(r.annualSavings)}</p>
        </div>
      </div>

      <table className="w-full rounded-lg bg-white text-left text-sm shadow-sm">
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
          {r.lines.map((/** @type {any} */ l, /** @type {number} */ i) => (
            <tr key={i} className="border-t border-slate-200">
              <td className="p-2">Line {i + 1}</td>
              <td className="p-2">{l.current.modelId}</td>
              <td className="p-2">{l.recommendedModelId}</td>
              <td className="p-2">{usd(l.savingsMonthly)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}