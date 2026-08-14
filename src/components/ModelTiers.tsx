import { MODEL_TIERS } from "../data/models";
import { formatTokens } from "../lib/estimate";

export function ModelTiers() {
  return (
    <div className="model-tiers">
      <h2 className="section-title">Not all models cost the same</h2>
      <p className="section-body">
        You can pick how much brainpower to rent. Smaller, faster models cost a
        fraction of the frontier ones — and for many jobs they&rsquo;re all you
        need. Prices are per <strong>million tokens</strong>, split into text you
        send in (input) and text the model writes back (output).
      </p>

      <div className="tier-cards">
        {MODEL_TIERS.map((tier) => (
          <article
            key={tier.id}
            className="tier-card"
            style={{ ["--accent" as string]: `var(${tier.accentVar})` }}
          >
            <span className="tier-kind">{tier.kind}</span>
            <h3 className="tier-name">{tier.name}</h3>
            <p className="tier-best">{tier.bestFor}</p>
            <p className="tier-tasks-label">Reach for it to…</p>
            <ul className="tier-tasks">
              {tier.sampleTasks.map((task) => (
                <li key={task}>{task}</li>
              ))}
            </ul>
            <dl className="tier-prices">
              <div>
                <dt>Input</dt>
                <dd>
                  ${tier.inputPerM}
                  <span className="tier-unit"> / M</span>
                </dd>
              </div>
              <div>
                <dt>Output</dt>
                <dd>
                  ${tier.outputPerM}
                  <span className="tier-unit"> / M</span>
                </dd>
              </div>
              <div>
                <dt>Context</dt>
                <dd>
                  {formatTokens(tier.contextTokens / 1000)}K
                  <span className="tier-unit"> tokens</span>
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
      <p className="anchor-note">
        <span className="anchor-big">1,000K tokens</span> of context ≈ ~750,000
        words — about <strong>8 average novels</strong> you can hand the model at
        once.
      </p>
      <p className="fine-print">
        Representative public list rates, chosen to show how tiers differ — as of
        2026, and rounded. Real prices change and vary by platform.
      </p>
    </div>
  );
}
