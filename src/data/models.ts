// Representative Claude model tiers used throughout the infographic.
//
// IMPORTANT: the prices below are *illustrative* public list rates (US dollars
// per one million tokens) chosen to show how tiers differ in cost. They are a
// teaching aid, not a billing source — real prices change over time and vary by
// platform. The UI surfaces this caveat wherever numbers are shown.

export type TierId = "haiku" | "sonnet" | "opus";

export interface ModelTier {
  id: TierId;
  /** Short label for the tier's role, e.g. "Fast & cheap". */
  kind: string;
  /** Marketing-style model name. */
  name: string;
  /** Dollars per 1,000,000 input tokens. */
  inputPerM: number;
  /** Dollars per 1,000,000 output tokens. */
  outputPerM: number;
  /** Context window in tokens. */
  contextTokens: number;
  /** One-line, plain-language description of when you'd reach for it. */
  bestFor: string;
  /** CSS custom-property name driving this tier's accent color. */
  accentVar: string;
}

export const MODEL_TIERS: ModelTier[] = [
  {
    id: "haiku",
    kind: "Fast & economical",
    name: "Claude Haiku",
    inputPerM: 1,
    outputPerM: 5,
    contextTokens: 200_000,
    bestFor:
      "High-volume, well-defined jobs — classification, extraction, quick replies.",
    accentVar: "--tier-haiku",
  },
  {
    id: "sonnet",
    kind: "Balanced",
    name: "Claude Sonnet",
    inputPerM: 3,
    outputPerM: 15,
    contextTokens: 1_000_000,
    bestFor:
      "The everyday workhorse — coding, analysis, and agents that need real reasoning.",
    accentVar: "--tier-sonnet",
  },
  {
    id: "opus",
    kind: "Frontier",
    name: "Claude Opus",
    inputPerM: 5,
    outputPerM: 25,
    contextTokens: 1_000_000,
    bestFor:
      "The hardest problems — long-horizon agents, deep research, tricky refactors.",
    accentVar: "--tier-opus",
  },
];

export function tierById(id: TierId): ModelTier {
  const tier = MODEL_TIERS.find((t) => t.id === id);
  if (!tier) throw new Error(`Unknown tier: ${id}`);
  return tier;
}
