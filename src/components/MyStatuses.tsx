import { useMemo, useState } from "react";
import type { Dataset } from "../types";

interface Props {
  dataset: Dataset;
  heldIds: Set<string>;
  onToggleHeld: (statusId: string) => void;
  onClear: () => void;
}

export default function MyStatuses({
  dataset,
  heldIds,
  onToggleHeld,
  onClear,
}: Props) {
  const [query, setQuery] = useState("");
  const programName = useMemo(
    () => new Map(dataset.programs.map((p) => [p.id, p.name])),
    [dataset]
  );

  const held = dataset.statuses.filter((s) => heldIds.has(s.id));

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return dataset.statuses
      .filter((s) => {
        const label = `${programName.get(s.programId) ?? ""} ${s.name}`.toLowerCase();
        return label.includes(q) && !heldIds.has(s.id);
      })
      .slice(0, 8);
  }, [query, dataset, heldIds, programName]);

  return (
    <section className="panel">
      <h2>My statuses</h2>
      <p className="hint">
        Add the statuses you already hold. Everything updates live — and you can
        also click nodes in the graph to toggle them.
      </p>

      <input
        className="search"
        placeholder="Search a status to add…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {matches.length > 0 && (
        <ul className="search-results">
          {matches.map((s) => (
            <li key={s.id}>
              <button
                onClick={() => {
                  onToggleHeld(s.id);
                  setQuery("");
                }}
              >
                + {programName.get(s.programId)} — {s.name}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="chips">
        {held.length === 0 && <span className="hint">None yet.</span>}
        {held.map((s) => (
          <button
            key={s.id}
            className="chip held"
            title="Remove"
            onClick={() => onToggleHeld(s.id)}
          >
            {programName.get(s.programId)} — {s.name} ✕
          </button>
        ))}
      </div>

      {held.length > 0 && (
        <button className="link-btn" onClick={onClear}>
          Clear all
        </button>
      )}
    </section>
  );
}
