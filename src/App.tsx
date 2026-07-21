import { useEffect, useMemo, useState } from "react";
import type { Dataset } from "./types";
import {
  loadDataset,
  loadHeld,
  saveDataset,
  saveHeld,
} from "./store/dataset";
import { claimableNow } from "./engine/recommend";
import GraphCanvas from "./components/GraphCanvas";
import MyStatuses from "./components/MyStatuses";
import Recommendations from "./components/Recommendations";
import DataEditor from "./components/DataEditor";

export default function App() {
  const [dataset, setDataset] = useState<Dataset>(() => loadDataset());
  const [held, setHeld] = useState<string[]>(() => loadHeld());
  const [highlight, setHighlight] = useState<Set<string>>(new Set());
  const [showEditor, setShowEditor] = useState(false);

  useEffect(() => saveDataset(dataset), [dataset]);
  useEffect(() => saveHeld(held), [held]);

  const heldIds = useMemo(() => new Set(held), [held]);

  // Statuses reachable right now (excludes held) — drives graph highlighting.
  const reachableIds = useMemo(() => {
    const claim = claimableNow(dataset, held);
    return new Set(claim.map((c) => c.status.id));
  }, [dataset, held]);

  const toggleHeld = (statusId: string) =>
    setHeld((prev) =>
      prev.includes(statusId)
        ? prev.filter((id) => id !== statusId)
        : [...prev, statusId]
    );

  const applyDataset = (next: Dataset) => {
    // Drop any held ids that no longer exist after an edit/import.
    const ids = new Set(next.statuses.map((s) => s.id));
    setHeld((prev) => prev.filter((id) => ids.has(id)));
    setDataset(next);
  };

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Status Match Optimizer</h1>
          <p className="tagline">
            Map the web of cross-brand status matches — and find the moves that
            take you furthest.
          </p>
        </div>
        <button className="toggle-editor" onClick={() => setShowEditor((v) => !v)}>
          {showEditor ? "Hide data editor" : "Edit match data"}
        </button>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <MyStatuses
            dataset={dataset}
            heldIds={heldIds}
            onToggleHeld={toggleHeld}
            onClear={() => setHeld([])}
          />
          <Recommendations
            dataset={dataset}
            heldIds={heldIds}
            onHighlight={setHighlight}
          />
          <div className="legend">
            <span><i className="dot airline" /> airline</span>
            <span><i className="dot hotel" /> hotel</span>
            <span><i className="dot car" /> car</span>
            <span><i className="ring held" /> held</span>
            <span><i className="ring reachable" /> reachable</span>
          </div>
        </aside>

        <main className="canvas">
          <GraphCanvas
            dataset={dataset}
            heldIds={heldIds}
            reachableIds={reachableIds}
            highlightIds={highlight}
            onToggleHeld={toggleHeld}
          />
        </main>
      </div>

      {showEditor && (
        <DataEditor
          dataset={dataset}
          onChange={applyDataset}
          onReset={applyDataset}
        />
      )}
    </div>
  );
}
