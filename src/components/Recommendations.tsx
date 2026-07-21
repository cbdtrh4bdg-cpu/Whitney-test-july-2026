import { useMemo, useState } from "react";
import type { Dataset } from "../types";
import {
  claimableNow,
  freshStartRecommendations,
  type Claimable,
} from "../engine/recommend";

interface Props {
  dataset: Dataset;
  heldIds: Set<string>;
  onHighlight: (statusIds: Set<string>) => void;
}

type Mode = "claim" | "fresh";

const effortLabel = (e: number) =>
  e <= 1 ? "instant" : e <= 3 ? "easy" : e <= 6 ? "moderate" : "involved";

export default function Recommendations({
  dataset,
  heldIds,
  onHighlight,
}: Props) {
  const [mode, setMode] = useState<Mode>("claim");

  const label = useMemo(() => {
    const programName = new Map(dataset.programs.map((p) => [p.id, p.name]));
    const byId = new Map(dataset.statuses.map((s) => [s.id, s]));
    return (statusId: string) => {
      const s = byId.get(statusId);
      if (!s) return statusId;
      return `${programName.get(s.programId) ?? ""} ${s.name}`;
    };
  }, [dataset]);

  const held = useMemo(() => [...heldIds], [heldIds]);

  const claim = useMemo(
    () => (mode === "claim" ? claimableNow(dataset, held) : []),
    [mode, dataset, held]
  );
  const fresh = useMemo(
    () => (mode === "fresh" ? freshStartRecommendations(dataset) : []),
    [mode, dataset]
  );

  const pathIds = (c: Claimable, from: string): Set<string> =>
    new Set<string>([from, ...c.path.map((p) => p.to)]);

  const renderPath = (c: Claimable, from: string) => (
    <div className="path">
      <span className="node-name">{label(from)}</span>
      {c.path.map((step, i) => (
        <span key={i}>
          {" "}
          <span className="arrow">→</span>{" "}
          <span className="node-name">{label(step.to)}</span>
          <span className="effort"> ({effortLabel(step.edge.effort)})</span>
        </span>
      ))}
    </div>
  );

  return (
    <section className="panel">
      <h2>Recommendations</h2>
      <div className="tabs">
        <button
          className={mode === "claim" ? "tab active" : "tab"}
          onClick={() => {
            setMode("claim");
            onHighlight(new Set());
          }}
        >
          Claim now
        </button>
        <button
          className={mode === "fresh" ? "tab active" : "tab"}
          onClick={() => {
            setMode("fresh");
            onHighlight(new Set());
          }}
        >
          Best fresh start
        </button>
      </div>

      {mode === "claim" && (
        <>
          {held.length === 0 ? (
            <p className="hint">
              Add a status you hold on the left to see everything you could match
              to right now.
            </p>
          ) : claim.length === 0 ? (
            <p className="hint">No new matches reachable from what you hold yet.</p>
          ) : (
            <ul className="rec-list">
              {claim.map((c) => {
                const from = c.path[0]?.edge.from ?? "";
                return (
                  <li
                    key={c.status.id}
                    className="rec-card"
                    onMouseEnter={() => onHighlight(pathIds(c, from))}
                    onMouseLeave={() => onHighlight(new Set())}
                  >
                    <div className="rec-title">
                      <strong>{label(c.status.id)}</strong>
                      <span className="badge">tier {c.status.tier}</span>
                      <span className="badge effort-badge">
                        {effortLabel(c.totalEffort)}
                      </span>
                    </div>
                    {renderPath(c, from)}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {mode === "fresh" && (
        <>
          <p className="hint">
            Starting from zero, these earnable statuses cascade the furthest —
            highest tiers for the least effort. Hover to trace the cascade.
          </p>
          <ul className="rec-list">
            {fresh.slice(0, 6).map((r, idx) => (
              <li
                key={r.start.id}
                className={idx === 0 ? "rec-card top" : "rec-card"}
                onMouseEnter={() =>
                  onHighlight(
                    new Set<string>([
                      r.start.id,
                      ...r.unlocked.map((u) => u.status.id),
                    ])
                  )
                }
                onMouseLeave={() => onHighlight(new Set())}
              >
                <div className="rec-title">
                  {idx === 0 && <span className="star">★</span>}
                  <strong>{label(r.start.id)}</strong>
                  <span className="badge">{r.unlocked.length} unlocked</span>
                  <span className="badge">{r.programsReached} programs</span>
                </div>
                <div className="hint">
                  Reaches up to tier {r.peakTier} · total effort{" "}
                  {effortLabel(r.totalEffort)}
                </div>
                <div className="unlocked-line">
                  {r.unlocked.slice(0, 6).map((u) => (
                    <span key={u.status.id} className="mini-chip">
                      {label(u.status.id)}
                    </span>
                  ))}
                  {r.unlocked.length > 6 && (
                    <span className="mini-chip more">
                      +{r.unlocked.length - 6}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
