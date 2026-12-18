
import { CATALOG } from "../../../shared/catalog/index.js";
import { TASKS, QUALITY } from "../../../shared/constants.js";

const LABELS = {
  chat: "Chat assistant",
  classification: "Classification or extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG or Q&A",
  agentic: "Agentic or multi-step",
};

const QUALITY_LABELS = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

/** @returns {import("../../../shared/types.js").WorkloadLine} */
export function newLine() {
  return {
    id: crypto.randomUUID(),
    modelId: CATALOG[0].id,
    requestsPerMonth: 10000,
    inputTokens: 1000,
    outputTokens: 200,
    task: "chat",
    quality: "good_enough",
    prefixShare: 0,
    batchShare: 0,
  };
}

/**
 * One editable workload line. Every input has a visible label.
 * @param {{
 *   lines: import("../../../shared/types.js").WorkloadLine[],
 *   onChange: (lines: import("../../../shared/types.js").WorkloadLine[]) => void
 * }} props
 */
export default function WorkloadForm({ lines, onChange }) {
  /** @param {number} index @param {Partial<import("../../../shared/types.js").WorkloadLine>} patch */
  function update(index, patch) {
    onChange(lines.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  return (
    <div className="space-y-6">
      {lines.map((line, index) => (
        <fieldset key={line.id} className="rounded-lg border border-slate-300 bg-white p-4">
          <legend className="px-1 text-sm font-semibold">Workload line {index + 1}</legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              Current model
              <select
                className="mt-1 w-full rounded border border-slate-300 p-2"
                value={line.modelId}
                onChange={(e) => update(index, { modelId: e.target.value })}
              >
                {CATALOG.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </label>

            <label className="block text-sm">
              Task type
              <select
                className="mt-1 w-full rounded border border-slate-300 p-2"
                value={line.task}
                onChange={(e) => update(index, { task: e.target.value })}
              >
                {TASKS.map((t) => (
                  <option key={t} value={t}>{LABELS[t]}</option>
                ))}
              </select>
            </label>

            <label className="block text-sm">
              Requests per month
              <input
                type="number" min="0" className="mt-1 w-full rounded border border-slate-300 p-2"
                value={line.requestsPerMonth}
                onChange={(e) => update(index, { requestsPerMonth: Number(e.target.value) })}
              />
            </label>

            <label className="block text-sm">
              Average input tokens per request
              <input
                type="number" min="1" className="mt-1 w-full rounded border border-slate-300 p-2"
                value={line.inputTokens}
                onChange={(e) => update(index, { inputTokens: Number(e.target.value) })}
              />
            </label>

            <label className="block text-sm">
              Average output tokens per request
              <input
                type="number" min="0" className="mt-1 w-full rounded border border-slate-300 p-2"
                value={line.outputTokens}
                onChange={(e) => update(index, { outputTokens: Number(e.target.value) })}
              />
            </label>

            <label className="block text-sm">
              Quality requirement
              <select
                className="mt-1 w-full rounded border border-slate-300 p-2"
                value={line.quality}
                onChange={(e) =>
  update(index, {
    quality: /** @type {import("../../../shared/types.js").WorkloadLine["quality"]} */ (e.target.value),
  })
}
              >
                {QUALITY.map((q) => (
                  <option key={q} value={q}>{QUALITY_LABELS[q]}</option>
                ))}
              </select>
            </label>

            <label className="block text-sm">
              Share of input that is a repeated prefix (0 to 1)
              <input
                type="number" min="0" max="1" step="0.05" className="mt-1 w-full rounded border border-slate-300 p-2"
                value={line.prefixShare}
                onChange={(e) => update(index, { prefixShare: Number(e.target.value) })}
              />
            </label>

            <label className="block text-sm">
              Share of requests that can wait up to 24 hours (0 to 1)
              <input
                type="number" min="0" max="1" step="0.05" className="mt-1 w-full rounded border border-slate-300 p-2"
                value={line.batchShare}
                onChange={(e) => update(index, { batchShare: Number(e.target.value) })}
              />
            </label>
          </div>

          {lines.length > 1 && (
            <button
              type="button"
              className="mt-4 text-sm text-red-700 underline"
              onClick={() => onChange(lines.filter((_, i) => i !== index))}
            >
              Remove this line
            </button>
          )}
        </fieldset>
      ))}

      {lines.length < 5 && (
        <button
          type="button"
          className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          onClick={() => onChange([...lines, newLine()])}
        >
          Add workload line
        </button>
      )}
    </div>
  );
}