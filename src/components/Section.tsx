import { useEffect, type ReactNode } from "react";
import { useInView } from "../hooks/useInView";
import { speak } from "../lib/speech";

interface SectionProps {
  id: string;
  /** Key point: spoken once when the section scrolls in, and shown as a caption. */
  narration?: string;
  className?: string;
  children: ReactNode;
}

/**
 * A full-width band of the infographic. Fires its narration line (browser TTS,
 * no-op when muted/unsupported) and an entrance animation the first time it
 * scrolls into view. The same line is always shown as a visible "key point"
 * caption so the content lands even when audio is unavailable.
 */
export function Section({ id, narration, className, children }: SectionProps) {
  const { ref, inView } = useInView<HTMLElement>({ threshold: 0.35 });

  useEffect(() => {
    if (inView && narration) speak(narration);
  }, [inView, narration]);

  return (
    <section
      id={id}
      ref={ref}
      className={`section ${inView ? "in-view" : ""} ${className ?? ""}`}
    >
      <div className="section-inner">
        {narration && (
          <p className="key-point">
            <span className="key-point-icon" aria-hidden="true">
              🔊
            </span>
            <span>{narration}</span>
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
