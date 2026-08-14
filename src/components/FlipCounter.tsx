import { memo } from "react";

interface FlipCounterProps {
  /** Pre-formatted string, e.g. "1,234" or "$12.34". Digits roll; other chars stay put. */
  value: string;
  /** Accessible label for the whole figure. */
  ariaLabel?: string;
}

/**
 * An odometer-style counter. Each digit lives in a fixed-height window over a
 * 0–9 strip; changing the value translates the strip so the new digit rolls into
 * place via a CSS transition. Non-digit characters (commas, $, .) render static.
 * Reduced-motion users get an instant snap (handled in CSS).
 */
function FlipCounterInner({ value, ariaLabel }: FlipCounterProps) {
  const chars = value.split("");
  return (
    <span className="flip-counter" role="text" aria-label={ariaLabel ?? value}>
      {chars.map((ch, i) => {
        const digit = /\d/.test(ch) ? Number(ch) : null;
        if (digit === null) {
          return (
            <span key={i} className="flip-sep" aria-hidden="true">
              {ch}
            </span>
          );
        }
        return (
          <span key={i} className="flip-digit" aria-hidden="true">
            <span
              className="flip-strip"
              style={{ transform: `translateY(${-digit * 10}%)` }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                <span key={d} className="flip-num">
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

export const FlipCounter = memo(FlipCounterInner);
