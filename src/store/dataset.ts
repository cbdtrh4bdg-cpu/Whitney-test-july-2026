import type { Category, Dataset, MatchEdge, Program, Status } from "../types";
import seed from "../data/seed.json";

const DATASET_KEY = "smo.dataset.v1";
const HELD_KEY = "smo.held.v1";

/** The bundled seed, stripped of the JSON `_comment` helper field. */
export function seedDataset(): Dataset {
  const { programs, statuses, matches } = seed as unknown as Dataset;
  return {
    programs: [...programs],
    statuses: [...statuses],
    matches: [...matches],
  };
}

/** Load the working dataset: the user's saved edits if present, else the seed. */
export function loadDataset(): Dataset {
  try {
    const raw = localStorage.getItem(DATASET_KEY);
    if (raw) return normalizeDataset(JSON.parse(raw));
  } catch {
    // Corrupt storage — fall back to the seed rather than crashing.
  }
  return seedDataset();
}

export function saveDataset(dataset: Dataset): void {
  localStorage.setItem(DATASET_KEY, JSON.stringify(dataset));
}

/** Discard local edits and return to the shipped seed. */
export function resetDataset(): Dataset {
  localStorage.removeItem(DATASET_KEY);
  return seedDataset();
}

export function loadHeld(): string[] {
  try {
    const raw = localStorage.getItem(HELD_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

export function saveHeld(held: string[]): void {
  localStorage.setItem(HELD_KEY, JSON.stringify(held));
}

/** Defensive parse so imported/stored data can't put the app into a bad state. */
export function normalizeDataset(input: unknown): Dataset {
  const obj = (input ?? {}) as Partial<Dataset>;
  const categories: Category[] = ["airline", "hotel", "car"];

  const programs: Program[] = Array.isArray(obj.programs)
    ? obj.programs
        .filter((p): p is Program => !!p && typeof p.id === "string")
        .map((p) => ({
          id: p.id,
          name: String(p.name ?? p.id),
          category: categories.includes(p.category) ? p.category : "airline",
        }))
    : [];

  const programIds = new Set(programs.map((p) => p.id));

  const statuses: Status[] = Array.isArray(obj.statuses)
    ? obj.statuses
        .filter((s): s is Status => !!s && typeof s.id === "string")
        .map((s) => ({
          id: s.id,
          programId: programIds.has(s.programId) ? s.programId : programs[0]?.id ?? "",
          name: String(s.name ?? s.id),
          tier: Number.isFinite(s.tier) ? s.tier : 1,
          earnable: s.earnable !== false,
        }))
    : [];

  const statusIds = new Set(statuses.map((s) => s.id));

  const matches: MatchEdge[] = Array.isArray(obj.matches)
    ? obj.matches
        .filter(
          (m): m is MatchEdge =>
            !!m && statusIds.has(m.from) && statusIds.has(m.to)
        )
        .map((m) => ({
          from: m.from,
          to: m.to,
          effort: Number.isFinite(m.effort) ? Math.max(1, m.effort) : 1,
          notes: m.notes,
          source: m.source,
        }))
    : [];

  return { programs, statuses, matches };
}

/** Serialize the dataset for the Export button. */
export function exportDataset(dataset: Dataset): string {
  return JSON.stringify(dataset, null, 2);
}
