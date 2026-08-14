import { MODEL_TIERS } from "../data/models";
import { costFor, ASSUMED_OUTPUT_TOKENS } from "../lib/estimate";

// One fixed, realistic job used to compare tiers apples-to-apples:
// "summarize a ~20-page document and list the risks".
const EXAMPLE_INPUT_TOKENS = 8_000;

interface Row {
  id: string;
  name: string;
  accentVar: string;
  perRequest: number;
  per1000: number;
}

export function CostCompare() {
  const rows: Row[] = MODEL_TIERS.map((tier) => {
    const perRequest = costFor(EXAMPLE_INPUT_TOKENS, ASSUMED_OUTPUT_TOKENS, tier);
    return {
      id: tier.id,
      name: tier.name,
      accentVar: tier.accentVar,
      perRequest,
      per1000: perRequest * 1000,
    };
  });
  const max = Math.max(...rows.map((r) => r.per1000));

  return (
    <div className="cost-compare">
      <h2 className="section-title">Same prompt, three price tags</h2>
      <p className="section-body">
        Here&rsquo;s one job — &ldquo;summarize this ~20-page document and list
        the risks&rdquo; (about {EXAMPLE_INPUT_TOKENS.toLocaleString()} tokens in,
        a short answer out) — run on each tier. A single request is fractions of a
        cent, so the bars show the cost of running it{" "}
        <strong>1,000 times</strong> to make the gap visible.
      </p>

      <div className="bar-chart" role="img" aria-label="Cost per 1,000 requests by model tier">
        {rows.map((r) => (
          <div className="bar-row" key={r.id}>
            <span className="bar-label">{r.name}</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{
                  width: `${(r.per1000 / max) * 100}%`,
                  background: `var(${r.accentVar})`,
                }}
              />
              <span className="bar-value">${r.per1000.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>

      <p className="section-body cost-takeaway">
        The frontier model costs about <strong>5&times;</strong> the cheapest one
        for the very same task. That difference is worth paying when the problem
        is genuinely hard — and easy to waste when it isn&rsquo;t. Matching the
        model to the job is where the savings live.
      </p>
      <p className="fine-print">
        Estimated from the illustrative rates above, assuming a{" "}
        {ASSUMED_OUTPUT_TOKENS}-token reply. A real bill also depends on the exact
        tokenizer, caching, and your actual output length.
      </p>
    </div>
  );
}
