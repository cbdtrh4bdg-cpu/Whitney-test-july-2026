import type { Dataset, Status } from "../types";
import { StatusGraph, type Reach } from "./graph";

/**
 * Tunable weights. The user chose to optimize for HIGHEST TIERS and LEAST
 * EFFORT, so the score rewards tier value and subtracts an effort penalty.
 */
export interface ScoreWeights {
  tierWeight: number;
  effortWeight: number;
}

export const DEFAULT_WEIGHTS: ScoreWeights = { tierWeight: 1, effortWeight: 0.5 };

/** A status you don't hold but could match to right now, with the cheapest path. */
export interface Claimable extends Reach {
  status: Status;
}

/**
 * Given the statuses you hold, list everything you could match to (not already
 * held), ranked by highest tier first, then least effort. This is the
 * "what can I claim right now" view.
 */
export function claimableNow(dataset: Dataset, held: string[]): Claimable[] {
  const graph = new StatusGraph(dataset);
  const heldSet = new Set(held);
  const reach = graph.reachFrom(held);

  const results: Claimable[] = [];
  for (const [statusId, r] of reach) {
    if (heldSet.has(statusId)) continue; // already have it
    const status = graph.statusById.get(statusId);
    if (!status) continue;
    results.push({ ...r, status });
  }

  results.sort(
    (a, b) => b.status.tier - a.status.tier || a.totalEffort - b.totalEffort
  );
  return results;
}

/** A ranked "fresh start" recommendation: earn this, and here's how far it cascades. */
export interface StartRecommendation {
  start: Status;
  /** Statuses unlocked by starting here (excludes the start itself). */
  unlocked: Claimable[];
  /** Number of distinct programs reached beyond the starting program. */
  programsReached: number;
  /** Highest tier value reached anywhere in the cascade. */
  peakTier: number;
  /** Total effort summed across the whole cascade. */
  totalEffort: number;
  /** Combined score: rewards high tiers, penalizes effort. */
  score: number;
}

/**
 * "Starting fresh, what should I hammer?" For every earnable status, simulate
 * holding it and measure how far the match web cascades, then rank. The top
 * result is the highest-leverage program to pursue first — the
 * "hammer American Airlines" answer.
 */
export function freshStartRecommendations(
  dataset: Dataset,
  weights: ScoreWeights = DEFAULT_WEIGHTS
): StartRecommendation[] {
  const graph = new StatusGraph(dataset);
  const recs: StartRecommendation[] = [];

  for (const start of dataset.statuses) {
    if (start.earnable === false) continue; // not a realistic starting point

    const reach = graph.reachFrom([start.id]);
    const unlocked: Claimable[] = [];
    const programs = new Set<string>();
    let peakTier = start.tier;
    let totalEffort = 0;
    let tierSum = 0;

    for (const [statusId, r] of reach) {
      if (statusId === start.id) continue;
      const status = graph.statusById.get(statusId);
      if (!status) continue;
      unlocked.push({ ...r, status });
      if (status.programId !== start.programId) programs.add(status.programId);
      peakTier = Math.max(peakTier, status.tier);
      totalEffort += r.totalEffort;
      tierSum += status.tier;
    }

    if (unlocked.length === 0) continue; // dead-end start, not worth recommending

    unlocked.sort(
      (a, b) => b.status.tier - a.status.tier || a.totalEffort - b.totalEffort
    );

    const score = weights.tierWeight * tierSum - weights.effortWeight * totalEffort;

    recs.push({
      start,
      unlocked,
      programsReached: programs.size,
      peakTier,
      totalEffort,
      score,
    });
  }

  recs.sort((a, b) => b.score - a.score);
  return recs;
}
