
import { useState } from "react";
import { postJson } from "../api.js";

/**
 * Plain-English workload description. The server returns structured lines,
 * which the parent loads into the form for review. On any failure, the
 * message explains that the manual form still works.
 * @param {{ onLines: (lines: any[]) => void }} props
 */
export default function IntakeBox({ onLines }) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState({ state: "idle", message: "" });
  const [inferred, setInferred] = useState(/** @type {string[]} */ ([]));

  /** @param {import("react").FormEvent<HTMLFormElement>} e */
  async function submit(e) {
    e.preventDefault();
    setStatus({ state: "loading", message: "Reading your description..." });
    setInferred([]);

    try {
      const { data } = await postJson("/api/intake", { text });
      if (!data.ok) {
        setStatus({ state: "error", message: data.message });
        return;
      }

      // The server doesn't send ids, so the client adds them before loading the form.
      const lines = data.lines.map((/** @type {any} */ l) => ({
        ...l,
        id: crypto.randomUUID(),
      }));
      onLines(lines);

            const notes = lines.flatMap((/** @type {any} */ l, /** @type {number} */ i) =>
        l.inferred.length > 0 ? [`Line ${i + 1}: ${l.inferred.join(", ")}`] : [],
      );
      setInferred(notes);
      setStatus({
        state: "ok",
        message: "Check the values below before you rely on the results. Fields listed here were estimated, not read from your text.",
      });
    } catch {
      setStatus({
        state: "error",
        message: "Couldn't reach the server. Please fill in the form instead. Nothing you typed is lost.",
      });
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg bg-white p-4 shadow-sm">
      <label className="block text-sm font-semibold" htmlFor="intake-text">
        Describe your workload in your own words
      </label>
      <textarea
        id="intake-text"
        className="w-full rounded border border-slate-300 p-2 text-sm"
        rows={4}
        minLength={10}
        maxLength={2000}
        placeholder="e.g. We run a support bot on GPT-4-class models, about 40k chats a month, with a long system prompt."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>{text.length} / 2000</span>
        <button
          type="submit"
          disabled={status.state === "loading" || text.trim().length < 10}
          className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Fill in the form
        </button>
      </div>

      <div aria-live="polite" className="text-sm">
        {status.state === "error" && (
          <p role="alert" className="text-red-700">{status.message}</p>
        )}
        {status.state === "loading" && <p className="text-slate-600">{status.message}</p>}
        {status.state === "ok" && (
          <div className="text-emerald-800">
            <p>{status.message}</p>
            {inferred.length > 0 && (
              <ul className="mt-1 list-disc pl-5">
                {inferred.map((n) => <li key={n}>{n}</li>)}
              </ul>
            )}
          </div>
        )}
      </div>
    </form>
  );
}