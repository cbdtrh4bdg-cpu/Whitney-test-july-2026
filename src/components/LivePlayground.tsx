import { useState } from "react";
import { MODEL_TIERS, tierById, type TierId } from "../data/models";
import {
  estimateTokens,
  costFor,
  formatTokens,
  ASSUMED_OUTPUT_TOKENS,
  DOCUMENT_TOKENS,
  LONG_CONTEXT_TOKENS,
} from "../lib/estimate";
import { useAnimatedValue } from "../hooks/useAnimatedValue";
import { FlipCounter } from "./FlipCounter";

const SAMPLE = "Draft a friendly reply to this customer email.";

function formatMoney(amount: number): string {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function LivePlayground() {
  const [text, setText] = useState(SAMPLE);
  const [docs, setDocs] = useState(0);
  const [longCtx, setLongCtx] = useState(0);
  const [tierId, setTierId] = useState<TierId>("sonnet");

  const tier = tierById(tierId);
  const inputTokens =
    estimateTokens(text) +
    docs * DOCUMENT_TOKENS +
    longCtx * LONG_CONTEXT_TOKENS;
  const perRequest = costFor(inputTokens, ASSUMED_OUTPUT_TOKENS, tier);
  const per1000 = perRequest * 1000;
  const contextPct = Math.min(100, (inputTokens / tier.contextTokens) * 100);

  // Ease the head-line figures so adding a document sends them visibly climbing.
  const animatedTokens = Math.round(useAnimatedValue(inputTokens));
  const animatedCost = useAnimatedValue(per1000);

  const reset = () => {
    setText(SAMPLE);
    setDocs(0);
    setLongCtx(0);
  };

  return (
    <div className="playground">
      <h2 className="section-title">Watch the meter run</h2>
      <p className="section-body">
        This is the whole idea in motion. Type, attach documents, and switch
        models — the token count and the running cost update live. Small prompts
        are almost free; pile on documents and long context and the numbers take
        off.
      </p>

      <div className="ticker">
        <div className="ticker-cell">
          <span className="ticker-label">Input tokens</span>
          <FlipCounter
            value={formatTokens(animatedTokens)}
            ariaLabel={`${formatTokens(inputTokens)} input tokens`}
          />
        </div>
        <div className="ticker-cell">
          <span className="ticker-label">Cost / 1,000 runs</span>
          <FlipCounter
            value={formatMoney(animatedCost)}
            ariaLabel={`${formatMoney(per1000)} per thousand runs`}
          />
          <span className="ticker-sub">
            {formatMoney(perRequest * 100)} per 100 · on {tier.name}
          </span>
        </div>
      </div>

      <div className="ctx-meter">
        <div className="ctx-meter-head">
          <span>Context window used</span>
          <span className="ctx-meter-pct">
            {contextPct < 0.1 && inputTokens > 0
              ? "<0.1"
              : contextPct.toFixed(1)}
            % of {formatTokens(tier.contextTokens / 1000)}K
          </span>
        </div>
        <div className="ctx-meter-track">
          <div
            className="ctx-meter-fill"
            style={{
              width: `${Math.max(contextPct, inputTokens > 0 ? 0.5 : 0)}%`,
              background: `var(${tier.accentVar})`,
            }}
          />
        </div>
      </div>

      <div className="playground-controls">
        <div className="control-group">
          <label className="field-label" htmlFor="play-input">
            Your prompt
          </label>
          <textarea
            id="play-input"
            className="token-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            spellCheck={false}
          />
        </div>

        <div className="control-group">
          <span className="field-label">Attach context</span>
          <div className="attach-row">
            <button
              type="button"
              className="btn"
              onClick={() => setDocs((d) => d + 1)}
            >
              + Document
              <span className="btn-sub">
                ~{formatTokens(DOCUMENT_TOKENS)} tk
              </span>
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setLongCtx((l) => l + 1)}
            >
              + Long context
              <span className="btn-sub">
                ~{formatTokens(LONG_CONTEXT_TOKENS)} tk
              </span>
            </button>
            <span className="attach-count">
              {docs} doc{docs === 1 ? "" : "s"} · {longCtx} long
            </span>
          </div>
        </div>

        <div className="control-group">
          <span className="field-label">Model</span>
          <div className="tier-switch" role="radiogroup" aria-label="Model tier">
            {MODEL_TIERS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={t.id === tierId}
                className={`tier-pill ${t.id === tierId ? "active" : ""}`}
                style={{ ["--accent" as string]: `var(${t.accentVar})` }}
                onClick={() => setTierId(t.id)}
              >
                {t.name.replace("Claude ", "")}
              </button>
            ))}
          </div>
        </div>

        <button type="button" className="btn btn-ghost reset-btn" onClick={reset}>
          Reset
        </button>
      </div>

      <p className="fine-print">
        Cost = input tokens &times; the tier&rsquo;s input rate + a fixed{" "}
        {ASSUMED_OUTPUT_TOKENS}-token reply &times; its output rate, from the
        illustrative rates shown earlier. A real tokenizer would count slightly
        differently.
      </p>
    </div>
  );
}
