import { useMemo, useRef, useState } from "react";
import type { Category, Dataset, MatchEdge, Status } from "../types";
import {
  exportDataset,
  normalizeDataset,
  resetDataset,
} from "../store/dataset";

interface Props {
  dataset: Dataset;
  onChange: (dataset: Dataset) => void;
  onReset: (dataset: Dataset) => void;
}

const slug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function DataEditor({ dataset, onChange, onReset }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const statusLabel = useMemo(() => {
    const programName = new Map(dataset.programs.map((p) => [p.id, p.name]));
    return (s: Status) => `${programName.get(s.programId) ?? ""} — ${s.name}`;
  }, [dataset]);

  // --- Add program ---
  const [progName, setProgName] = useState("");
  const [progCat, setProgCat] = useState<Category>("airline");
  const addProgram = () => {
    if (!progName.trim()) return;
    const id = slug(progName);
    if (dataset.programs.some((p) => p.id === id)) return;
    onChange({
      ...dataset,
      programs: [...dataset.programs, { id, name: progName.trim(), category: progCat }],
    });
    setProgName("");
  };

  // --- Add status ---
  const [stProg, setStProg] = useState("");
  const [stName, setStName] = useState("");
  const [stTier, setStTier] = useState(1);
  const [stEarnable, setStEarnable] = useState(true);
  const addStatus = () => {
    const programId = stProg || dataset.programs[0]?.id;
    if (!programId || !stName.trim()) return;
    const id = `${programId}-${slug(stName)}`;
    if (dataset.statuses.some((s) => s.id === id)) return;
    onChange({
      ...dataset,
      statuses: [
        ...dataset.statuses,
        { id, programId, name: stName.trim(), tier: stTier, earnable: stEarnable },
      ],
    });
    setStName("");
  };

  // --- Add match ---
  const [mFrom, setMFrom] = useState("");
  const [mTo, setMTo] = useState("");
  const [mEffort, setMEffort] = useState(1);
  const [mNotes, setMNotes] = useState("");
  const addMatch = () => {
    if (!mFrom || !mTo || mFrom === mTo) return;
    if (dataset.matches.some((m) => m.from === mFrom && m.to === mTo)) return;
    const edge: MatchEdge = { from: mFrom, to: mTo, effort: mEffort };
    if (mNotes.trim()) edge.notes = mNotes.trim();
    onChange({ ...dataset, matches: [...dataset.matches, edge] });
    setMNotes("");
  };
  const removeMatch = (from: string, to: string) => {
    onChange({
      ...dataset,
      matches: dataset.matches.filter((m) => !(m.from === from && m.to === to)),
    });
  };

  // --- Export / import ---
  const doExport = () => {
    const blob = new Blob([exportDataset(dataset)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "status-matches.json";
    a.click();
    URL.revokeObjectURL(url);
  };
  const doImport = (file: File) => {
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = normalizeDataset(JSON.parse(String(reader.result)));
        if (parsed.programs.length === 0)
          throw new Error("No programs found in file.");
        onChange(parsed);
      } catch (e) {
        setImportError(e instanceof Error ? e.message : "Invalid JSON file.");
      }
    };
    reader.readAsText(file);
  };

  const sorted = [...dataset.statuses].sort((a, b) =>
    statusLabel(a).localeCompare(statusLabel(b))
  );

  return (
    <section className="panel editor">
      <h2>Data editor</h2>
      <p className="hint">
        Match offers change constantly — add and correct them here. Everything is
        saved in your browser. Export to share the dataset with your partner.
      </p>

      <details>
        <summary>Add a program</summary>
        <div className="form-row">
          <input
            placeholder="Program name (e.g. Sixt)"
            value={progName}
            onChange={(e) => setProgName(e.target.value)}
          />
          <select value={progCat} onChange={(e) => setProgCat(e.target.value as Category)}>
            <option value="airline">airline</option>
            <option value="hotel">hotel</option>
            <option value="car">car</option>
          </select>
          <button onClick={addProgram}>Add</button>
        </div>
      </details>

      <details>
        <summary>Add a status</summary>
        <div className="form-row">
          <select value={stProg} onChange={(e) => setStProg(e.target.value)}>
            <option value="">— program —</option>
            {dataset.programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <input
            placeholder="Status name"
            value={stName}
            onChange={(e) => setStName(e.target.value)}
          />
          <label className="inline">
            tier
            <input
              type="number"
              min={1}
              max={9}
              value={stTier}
              onChange={(e) => setStTier(Number(e.target.value))}
            />
          </label>
          <label className="inline">
            <input
              type="checkbox"
              checked={stEarnable}
              onChange={(e) => setStEarnable(e.target.checked)}
            />
            earnable
          </label>
          <button onClick={addStatus}>Add</button>
        </div>
      </details>

      <details open>
        <summary>Add a match ({dataset.matches.length} total)</summary>
        <div className="form-row">
          <select value={mFrom} onChange={(e) => setMFrom(e.target.value)}>
            <option value="">— if you hold —</option>
            {sorted.map((s) => (
              <option key={s.id} value={s.id}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
          <select value={mTo} onChange={(e) => setMTo(e.target.value)}>
            <option value="">— you can match to —</option>
            {sorted.map((s) => (
              <option key={s.id} value={s.id}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
          <label className="inline">
            effort
            <input
              type="number"
              min={1}
              max={5}
              value={mEffort}
              onChange={(e) => setMEffort(Number(e.target.value))}
            />
          </label>
          <input
            placeholder="notes (optional)"
            value={mNotes}
            onChange={(e) => setMNotes(e.target.value)}
          />
          <button onClick={addMatch}>Add</button>
        </div>
        <ul className="match-list">
          {dataset.matches.map((m) => (
            <li key={`${m.from}->${m.to}`}>
              <span>
                {statusLabel(dataset.statuses.find((s) => s.id === m.from)!)} →{" "}
                {statusLabel(dataset.statuses.find((s) => s.id === m.to)!)}{" "}
                <em>(effort {m.effort})</em>
              </span>
              <button className="link-btn" onClick={() => removeMatch(m.from, m.to)}>
                remove
              </button>
            </li>
          ))}
        </ul>
      </details>

      <div className="editor-actions">
        <button onClick={doExport}>Export JSON</button>
        <button onClick={() => fileRef.current?.click()}>Import JSON</button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) doImport(f);
            e.target.value = "";
          }}
        />
        <button
          className="danger"
          onClick={() => {
            if (confirm("Discard your edits and restore the starter dataset?"))
              onReset(resetDataset());
          }}
        >
          Reset to seed
        </button>
      </div>
      {importError && <p className="error">{importError}</p>}
    </section>
  );
}
