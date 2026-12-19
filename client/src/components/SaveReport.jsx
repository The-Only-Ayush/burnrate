
import { useState } from "react";
import { postJson } from "../api.js";

/**
 * Saves the current workload as a public report, then offers to email the link.
 * Email is asked only after the results are shown, never before.
 * @param {{ lines: import("../../../shared/types.js").WorkloadLine[] }} props
 */
export default function SaveReport({ lines }) {
  const [reportId, setReportId] = useState(/** @type {string | null} */ (null));
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ state: "idle", message: "" });

  async function save() {
    setStatus({ state: "loading", message: "Saving your report..." });
    const { status: code, data } = await postJson("/api/reports", { lines });
    if (code !== 201 || !data.ok) {
      setStatus({ state: "error", message: data.message ?? "Could not save the report." });
      return;
    }
    setReportId(data.id);
    setStatus({ state: "idle", message: "" });
  }

  /** @param {import("react").FormEvent<HTMLFormElement>} e */
  async function sendLink(e) {
    e.preventDefault();
    const { data } = await postJson("/api/leads", { kind: "report", email, reportId });
    setStatus({ state: data.ok ? "ok" : "error", message: data.message });
  }

  if (!reportId) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          onClick={save}
          className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Save and get a shareable link
        </button>
        <p role="status" className="text-sm text-slate-600">{status.message}</p>
        {status.state === "error" && (
          <p role="alert" className="text-sm text-red-700">{status.message}</p>
        )}
      </div>
    );
  }

  const link = `${window.location.origin}/r/${reportId}`;

  return (
    <div className="space-y-4 rounded-lg bg-white p-4 shadow-sm">
      <p className="text-sm">
        Your shareable link:{" "}
        <a className="font-medium text-blue-700 underline" href={`/r/${reportId}`}>{link}</a>
      </p>

      <form onSubmit={sendLink} className="space-y-2">
        <label className="block text-sm font-semibold" htmlFor="save-email">
          Email me this report (optional)
        </label>
        <div className="flex gap-2">
          <input
            id="save-email"
            type="email"
            required
            maxLength={254}
            className="flex-1 rounded border border-slate-300 p-2 text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" className="rounded bg-slate-900 px-4 py-2 text-sm text-white">
            Send link
          </button>
        </div>
      </form>

      <p role="status" className="text-sm">{status.message}</p>
    </div>
  );
}