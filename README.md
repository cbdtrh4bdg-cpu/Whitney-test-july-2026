# Status Match Optimizer

Frequent travelers rack up loyalty status across airlines, hotels, and rental-car companies — and
one of the easiest ways to get *more* status is the **status match**: hold status in one program,
and another program will grant you a comparable tier for free. Those matches chain together
(United Platinum → Hertz President's Circle → a hotel program that matches Hertz → …), forming a
web that's normally scattered across forums and impossible to see whole.

This app models that web as a graph and answers two questions:

1. **"What can I claim right now?"** — given the statuses you already hold, every status you could
   match to, ranked by highest tier for the least effort, with the exact chain of matches to get
   there.
2. **"Starting fresh, what should I hammer?"** — the single earnable status that cascades furthest,
   so you know where to spend your effort first.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
npm run test     # engine unit tests (Vitest)
```

## Using it

- **My statuses** (left) — search and add the statuses you hold, or click nodes in the graph to
  toggle them. Held statuses are ringed in amber; everything you can currently match to is ringed
  in blue.
- **Recommendations** — switch between *Claim now* and *Best fresh start*. Hover any card to trace
  its cascade on the graph.
- **Graph** — nodes are statuses, colored by category (airline / hotel / car) and sized by tier;
  arrows are match offers. Pan and zoom freely.
- **Edit match data** (top-right) — add or correct programs, statuses, and matches. Match offers
  change constantly, so this is where you keep the dataset honest. **Export** the JSON to share the
  dataset with your partner and **Import** it back on their machine. Everything is saved in your
  browser (`localStorage`); *Reset to seed* restores the starter data.

## How it works

- `src/data/seed.json` — the starter dataset. It's **illustrative**: a plausible set of major
  programs and known-style matches to get you going, not an authoritative or current list. Correct
  it in the Data Editor as you learn what's actually being matched.
- `src/types.ts` — the model. A `Status` has a numeric `tier` (higher = better) and an `earnable`
  flag (whether it's a realistic starting point). A `MatchEdge` has an `effort` from 1 (instant) to
  5 (requires a challenge).
- `src/engine/` — the brains, kept independent of the UI and unit-tested:
  - `graph.ts` runs a least-effort (Dijkstra) traversal over the match edges to find the cheapest
    path to every reachable status.
  - `recommend.ts` turns that into the two recommendation views, scoring so that **higher tiers**
    and **lower effort** both push a recommendation up the list (weights in `DEFAULT_WEIGHTS`).
- `src/components/` — the React UI (graph via Cytoscape.js, plus the panels).

## Notes

The seed data is a starting point, not travel advice — always confirm a match offer with the
program directly before counting on it.
