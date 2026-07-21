import type { Dataset, MatchEdge, Status } from "../types";

/** A single hop in a match path. */
export interface PathStep {
  edge: MatchEdge;
  /** The status you arrive at after taking this edge. */
  to: string;
}

/** The cheapest (least-effort) way to reach a status from a set of held statuses. */
export interface Reach {
  statusId: string;
  /** Total effort summed across every hop from the nearest held status. 0 if already held. */
  totalEffort: number;
  /** Ordered hops from a held status to this one. Empty if already held. */
  path: PathStep[];
}

/** Indexes over a dataset for fast lookup + traversal. */
export class StatusGraph {
  readonly statusById = new Map<string, Status>();
  /** Outgoing match edges keyed by source status id. */
  readonly outgoing = new Map<string, MatchEdge[]>();

  constructor(readonly dataset: Dataset) {
    for (const s of dataset.statuses) this.statusById.set(s.id, s);
    for (const e of dataset.matches) {
      // Ignore edges that reference statuses not present in the dataset.
      if (!this.statusById.has(e.from) || !this.statusById.has(e.to)) continue;
      const list = this.outgoing.get(e.from);
      if (list) list.push(e);
      else this.outgoing.set(e.from, [e]);
    }
  }

  /**
   * Dijkstra over match edges, weighted by `effort`, from every held status.
   * Returns the min-effort Reach for each status reachable from `held`,
   * including the held statuses themselves (effort 0). This is what powers both
   * "what can I claim now" (seed with statuses you hold) and the "fresh start"
   * scoring (seed with a single candidate start).
   */
  reachFrom(held: Iterable<string>): Map<string, Reach> {
    const best = new Map<string, Reach>();

    // Priority "queue" kept simple: small graphs, so a linear scan for the min
    // is plenty fast and keeps the code dependency-free and easy to audit.
    const frontier: Reach[] = [];

    for (const id of held) {
      if (!this.statusById.has(id)) continue;
      const start: Reach = { statusId: id, totalEffort: 0, path: [] };
      best.set(id, start);
      frontier.push(start);
    }

    while (frontier.length > 0) {
      // Pop the lowest-effort frontier entry.
      let minIdx = 0;
      for (let i = 1; i < frontier.length; i++) {
        if (frontier[i].totalEffort < frontier[minIdx].totalEffort) minIdx = i;
      }
      const current = frontier.splice(minIdx, 1)[0];

      // Skip if we've since found a cheaper route to this node.
      const known = best.get(current.statusId);
      if (known && known.totalEffort < current.totalEffort) continue;

      for (const edge of this.outgoing.get(current.statusId) ?? []) {
        const nextEffort = current.totalEffort + edge.effort;
        const existing = best.get(edge.to);
        if (existing && existing.totalEffort <= nextEffort) continue;
        const next: Reach = {
          statusId: edge.to,
          totalEffort: nextEffort,
          path: [...current.path, { edge, to: edge.to }],
        };
        best.set(edge.to, next);
        frontier.push(next);
      }
    }

    return best;
  }
}
