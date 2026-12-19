
import { useEffect, useState } from "react";
import WorkloadForm, { newLine } from "../components/WorkloadForm.jsx";
import Results from "../components/Results.jsx";
import IntakeBox from "../components/IntakeBox.jsx";
import { loadLines, saveLines } from "../lib/storage.js";
import SaveReport from "../components/SaveReport.jsx";

export default function Home() {
  const [lines, setLines] = useState(() => {
    const saved = loadLines();
    return saved.length > 0 ? saved : [newLine()];
  });

  useEffect(() => {
    saveLines(lines);
  }, [lines]);

  return (
    <main className="mx-auto max-w-5xl space-y-10 p-6">
      <header>
        <h1 className="text-3xl font-bold">Burnrate</h1>
        <p className="mt-2 text-slate-600">
          Describe your LLM workload and see which cheaper models meet the same quality bar.
        </p>
      </header>

      <section aria-labelledby="intake-heading" className="space-y-4">
        <h2 id="intake-heading" className="text-2xl font-bold">Describe it</h2>
        <IntakeBox onLines={setLines} />
      </section>

      <section aria-labelledby="form-heading" className="space-y-4">
        <h2 id="form-heading" className="text-2xl font-bold">Your workload</h2>
        <WorkloadForm lines={lines} onChange={setLines} />
      </section>

      {lines.length > 0 && <Results lines={lines} />}
            {lines.length > 0 && <Results lines={lines} />}
      {lines.length > 0 && <SaveReport lines={lines} />}
    </main>
  );
}