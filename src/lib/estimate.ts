// Illustrative token & cost estimation for the infographic.
//
// A real language model uses a byte-pair-encoding tokenizer that we can't run in
// the browser, so these are deliberately simple approximations — good enough to
// teach the *shape* of how cost scales, clearly labelled as estimates in the UI.

import type { ModelTier } from "../data/models";

/** Roughly how many characters make up one token in typical English prose. */
const CHARS_PER_TOKEN = 4;

/**
 * Estimate the number of tokens in a piece of text.
 *
 * Blends a characters/4 estimate with a words * 1.33 estimate (both are common
 * rules of thumb) and takes the larger, so short punctuation-heavy strings and
 * long prose both land in a believable range.
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  const byChars = Math.ceil(text.length / CHARS_PER_TOKEN);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const byWords = Math.ceil(words * 1.33);
  return Math.max(byChars, byWords);
}

/**
 * Split text into illustrative "token" pieces for display. This is NOT a real
 * tokenizer — it just chunks words (and long words into ~CHARS_PER_TOKEN pieces)
 * so learners can see that a token is a fragment of text, usually smaller than a
 * word. Whitespace is attached to the preceding piece.
 */
export function toDisplayTokens(text: string): string[] {
  if (!text) return [];
  const pieces: string[] = [];
  // Split keeping the whitespace so we can reattach it to each chunk.
  for (const chunk of text.match(/\S+\s*|\s+/g) ?? []) {
    const core = chunk.trimEnd();
    const trailing = chunk.slice(core.length);
    if (!core) {
      // Pure whitespace — merge into the previous piece if possible.
      if (pieces.length) pieces[pieces.length - 1] += chunk;
      else pieces.push(chunk);
      continue;
    }
    if (core.length <= CHARS_PER_TOKEN + 1) {
      pieces.push(core + trailing);
    } else {
      // Break a long word into ~CHARS_PER_TOKEN-sized fragments.
      for (let i = 0; i < core.length; i += CHARS_PER_TOKEN) {
        const frag = core.slice(i, i + CHARS_PER_TOKEN);
        const isLast = i + CHARS_PER_TOKEN >= core.length;
        pieces.push(isLast ? frag + trailing : frag);
      }
    }
  }
  return pieces;
}

/**
 * Cost in US dollars of one request with the given input and output token
 * counts on a given tier.
 */
export function costFor(
  inputTokens: number,
  outputTokens: number,
  tier: ModelTier,
): number {
  return (
    (inputTokens / 1_000_000) * tier.inputPerM +
    (outputTokens / 1_000_000) * tier.outputPerM
  );
}

/** A typical assistant reply length, held fixed so input length is the visible driver. */
export const ASSUMED_OUTPUT_TOKENS = 500;

/** Tokens added when a learner attaches one "document" (~a 5-page PDF). */
export const DOCUMENT_TOKENS = 3_000;

/** Tokens added when a learner attaches a big "long context" blob (~a short book chapter). */
export const LONG_CONTEXT_TOKENS = 40_000;

/** Format a dollar amount, keeping small values legible (fractions of a cent). */
export function formatUSD(amount: number): string {
  if (amount === 0) return "$0.00";
  if (amount < 0.01) return `$${amount.toFixed(5)}`;
  if (amount < 1) return `$${amount.toFixed(4)}`;
  return `$${amount.toFixed(2)}`;
}

/** Format a token count with thousands separators. */
export function formatTokens(count: number): string {
  return count.toLocaleString("en-US");
}
