import { useState } from "react";
import { estimateTokens, toDisplayTokens, formatTokens } from "../lib/estimate";

const SAMPLE = "AI models read text as tokens, not words.";

export function TokenExplainer() {
  const [text, setText] = useState(SAMPLE);
  const pieces = toDisplayTokens(text);
  const tokens = estimateTokens(text);
  const chars = text.length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="token-explainer">
      <h2 className="section-title">First, what is a token?</h2>
      <p className="section-body">
        A model doesn&rsquo;t see whole words — it breaks text into{" "}
        <strong>tokens</strong>: short chunks, often just a few characters. As a
        rough rule, one token is about four characters of English, so a page of
        text is a few hundred tokens. Type below and watch your words split into
        the pieces a model actually pays for.
      </p>

      <label className="field-label" htmlFor="token-input">
        Try your own text
      </label>
      <textarea
        id="token-input"
        className="token-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        spellCheck={false}
      />

      <div className="token-chips" aria-hidden="true">
        {pieces.map((p, i) => (
          <span className="token-chip" key={i}>
            {p === "" ? " " : p}
          </span>
        ))}
      </div>

      <div className="token-stats">
        <div className="token-stat">
          <span className="token-stat-value">{formatTokens(tokens)}</span>
          <span className="token-stat-label">tokens (≈)</span>
        </div>
        <div className="token-stat">
          <span className="token-stat-value">{formatTokens(words)}</span>
          <span className="token-stat-label">words</span>
        </div>
        <div className="token-stat">
          <span className="token-stat-value">{formatTokens(chars)}</span>
          <span className="token-stat-label">characters</span>
        </div>
      </div>
      <p className="fine-print">
        The chunks above are a simplified stand-in. Real tokenizers are learned
        from data and split text a little differently — but the idea is the same.
      </p>
    </div>
  );
}
