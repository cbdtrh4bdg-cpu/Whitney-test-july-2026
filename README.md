# The Real Cost of AI — an interactive infographic

A single-page, scroll-driven infographic that teaches the **cost/benefit of using
AI** from first principles:

1. **What is a token?** — type into a live box and watch your text break into the
   token chunks a model actually bills for.
2. **Model tiers** — Haiku, Sonnet, and Opus side by side, with plain-language
   strengths, context windows, and price-per-million-tokens.
3. **Same prompt, three price tags** — one realistic job run on each tier, shown
   as a cost comparison so the ~5× spread between cheapest and frontier is
   obvious.
4. **A live meter** — type, attach documents, and switch models while a
   flip-chart ticker rolls the token count and running cost in real time. Pile on
   context and watch the numbers take off.

A short **browser voiceover** (Web Speech API) narrates the key point of each
section as it scrolls into view, with a mute toggle. There's also a light/dark
theme toggle; the page otherwise follows your OS theme.

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run build:html # single self-contained dist-html/index.html (open directly)
```

The `build:html` output inlines all JS and CSS into one file that runs by just
opening it in a browser — no server needed.

## How it works

- `src/data/models.ts` — the three model tiers and their **illustrative** list
  prices ($/million tokens) and context windows.
- `src/lib/estimate.ts` — client-side token and cost estimation. A real
  byte-pair tokenizer can't run in the browser, so tokens are approximated
  (~4 characters each) and cost is `tokens × tier rate`. Everything is labelled
  as an estimate in the UI.
- `src/lib/speech.ts` — a thin wrapper over the browser's `SpeechSynthesis` API
  for the voiceover, with a mute preference saved to `localStorage`. It degrades
  gracefully: on a browser without speech synthesis the on-screen narration text
  remains.
- `src/hooks/` — `useInView` (fire narration + entrance animation when a section
  scrolls into view) and `useAnimatedValue` (ease the ticker figures so big jumps
  visibly climb; snaps instantly under `prefers-reduced-motion`).
- `src/components/` — the React UI: the five sections, the `FlipCounter`
  odometer, and the voiceover / theme controls.

The colour system uses a colorblind-safe categorical palette (blue / orange /
aqua for the three tiers), defined as theme-aware CSS custom properties in
`src/styles.css`.

## A note on the numbers

Token counts and dollar figures here are **illustrative estimates for teaching**,
not a billing tool. Real costs depend on the exact tokenizer, your actual output
length, prompt caching, and current per-platform pricing.
