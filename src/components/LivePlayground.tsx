import { useMemo, useState } from "react";
import { MODEL_TIERS, tierById, type TierId } from "../data/models";
import {
  ATTACHMENT_KINDS,
  RESPONSE_LENGTHS,
  kindById,
} from "../data/attachments";
import { estimateTokens, formatTokens, formatUSD } from "../lib/estimate";
import { useAnimatedValue } from "../hooks/useAnimatedValue";
import { FlipCounter } from "./FlipCounter";

const SAMPLE = "Summarize the attached report and list the top risks for our team.";

interface Attachment {
  uid: number;
  kindId: string;
  sizeIndex: number;
}

function moneyBig(amount: number): string {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

let uidSeq = 0;

export function LivePlayground() {
  const [prompt, setPrompt] = useState(SAMPLE);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [pickKind, setPickKind] = useState(ATTACHMENT_KINDS[0].id);
  const [pickSize, setPickSize] = useState(0);
  const [responseId, setResponseId] = useState("standard");
  const [tierId, setTierId] = useState<TierId>("sonnet");

  const tier = tierById(tierId);
  const response =
    RESPONSE_LENGTHS.find((r) => r.id === responseId) ?? RESPONSE_LENGTHS[1];

  const attachmentTokens = useMemo(
    () =>
      attachments.reduce(
        (sum, a) => sum + kindById(a.kindId).sizes[a.sizeIndex].tokens,
        0,
      ),
    [attachments],
  );

  const promptTokens = estimateTokens(prompt);
  const inputTokens = promptTokens + attachmentTokens;
  const outputTokens = response.tokens;
  const totalTokens = inputTokens + outputTokens;

  const inputCost = (inputTokens / 1_000_000) * tier.inputPerM;
  const outputCost = (outputTokens / 1_000_000) * tier.outputPerM;
  const total = inputCost + outputCost;
  const per1000 = total * 1000;
  const contextPct = Math.min(100, (inputTokens / tier.contextTokens) * 100);
  const rateRatio = Math.round(tier.outputPerM / tier.inputPerM);

  const animatedTokens = Math.round(useAnimatedValue(totalTokens));
  const animatedCost = useAnimatedValue(per1000);

  const activeKind = kindById(pickKind);
  const addAttachment = () => {
    setAttachments((list) => [
      ...list,
      { uid: uidSeq++, kindId: pickKind, sizeIndex: pickSize },
    ]);
  };
  const removeAttachment = (uid: number) =>
    setAttachments((list) => list.filter((a) => a.uid !== uid));

  const reset = () => {
    setPrompt(SAMPLE);
    setAttachments([]);
    setResponseId("standard");
  };

  return (
    <div className="playground">
      <h2 className="section-title">Watch the meter run</h2>
      <p className="section-body">
        This is the whole idea in motion. Paste a prompt you actually use, attach
        the kinds of files you&rsquo;d really send, pick how long a reply you
        expect, and choose a model. The token count and running cost update live —
        and note that the model&rsquo;s <strong>reply</strong> is billed at a
        higher rate than what you send in.
      </p>

      <div className="ticker">
        <div className="ticker-cell">
          <span className="ticker-label">Total tokens</span>
          <FlipCounter
            value={formatTokens(animatedTokens)}
            ariaLabel={`${formatTokens(totalTokens)} total tokens`}
          />
          <span className="ticker-sub">
            {formatTokens(inputTokens)} in · {formatTokens(outputTokens)} out
          </span>
        </div>
        <div className="ticker-cell">
          <span className="ticker-label">Cost / 1,000 runs</span>
          <FlipCounter
            value={moneyBig(animatedCost)}
            ariaLabel={`${moneyBig(per1000)} per thousand runs`}
          />
          <span className="ticker-sub">
            {formatUSD(total)} per request · on {tier.name}
          </span>
        </div>
      </div>

      <div className="cost-split">
        <div className="cost-split-row">
          <span className="cost-split-key">
            <span className="dot dot-in" aria-hidden="true" /> Input
          </span>
          <span className="cost-split-mid">
            {formatTokens(inputTokens)} tk × ${tier.inputPerM}/M
          </span>
          <span className="cost-split-val">{formatUSD(inputCost)}</span>
        </div>
        <div className="cost-split-row">
          <span className="cost-split-key">
            <span className="dot dot-out" aria-hidden="true" /> Output
          </span>
          <span className="cost-split-mid">
            {formatTokens(outputTokens)} tk × ${tier.outputPerM}/M
          </span>
          <span className="cost-split-val">{formatUSD(outputCost)}</span>
        </div>
        <div className="cost-split-row cost-split-total">
          <span className="cost-split-key">Per request</span>
          <span className="cost-split-mid">
            output costs {rateRatio}× more per token
          </span>
          <span className="cost-split-val">{formatUSD(total)}</span>
        </div>
      </div>

      <div className="ctx-meter">
        <div className="ctx-meter-head">
          <span>Context window used</span>
          <span className="ctx-meter-pct">
            {contextPct < 0.1 && inputTokens > 0 ? "<0.1" : contextPct.toFixed(1)}%
            of {formatTokens(tier.contextTokens / 1000)}K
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
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={2}
            spellCheck={false}
            placeholder="Paste a prompt you actually use…"
          />
          <span className="field-hint">
            ≈ {formatTokens(promptTokens)} tokens of prompt text
          </span>
        </div>

        <div className="control-group">
          <span className="field-label">Attach files</span>
          <div className="attach-builder">
            <select
              className="select"
              aria-label="File type"
              value={pickKind}
              onChange={(e) => {
                setPickKind(e.target.value);
                setPickSize(0);
              }}
            >
              {ATTACHMENT_KINDS.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.icon} {k.label}
                </option>
              ))}
            </select>
            <select
              className="select"
              aria-label="File size"
              value={pickSize}
              onChange={(e) => setPickSize(Number(e.target.value))}
            >
              {activeKind.sizes.map((s, i) => (
                <option key={s.label} value={i}>
                  {s.label} · ~{formatTokens(s.tokens)} tk
                </option>
              ))}
            </select>
            <button type="button" className="btn" onClick={addAttachment}>
              + Add
            </button>
          </div>
          <span className="field-hint">{activeKind.note}</span>

          {attachments.length > 0 && (
            <ul className="attach-list">
              {attachments.map((a) => {
                const kind = kindById(a.kindId);
                const size = kind.sizes[a.sizeIndex];
                return (
                  <li className="attach-item" key={a.uid}>
                    <span className="attach-item-name">
                      <span aria-hidden="true">{kind.icon}</span> {kind.label} ·{" "}
                      {size.label}
                    </span>
                    <span className="attach-item-tk">
                      {formatTokens(size.tokens)} tk
                    </span>
                    <button
                      type="button"
                      className="attach-remove"
                      aria-label={`Remove ${kind.label} ${size.label}`}
                      onClick={() => removeAttachment(a.uid)}
                    >
                      ×
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="control-group">
          <span className="field-label">Expected reply length</span>
          <div className="seg" role="radiogroup" aria-label="Expected reply length">
            {RESPONSE_LENGTHS.map((r) => (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={r.id === responseId}
                className={`seg-btn ${r.id === responseId ? "active" : ""}`}
                onClick={() => setResponseId(r.id)}
              >
                {r.label}
                <span className="seg-sub">~{formatTokens(r.tokens)} tk</span>
              </button>
            ))}
          </div>
          <span className="field-hint">{response.hint}</span>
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
        Cost = input tokens × the tier&rsquo;s input rate + your expected reply ×
        its (higher) output rate, from the illustrative rates shown earlier. Real
        tokenizers, caching, and your actual reply length will shift the exact
        number.
      </p>
    </div>
  );
}
