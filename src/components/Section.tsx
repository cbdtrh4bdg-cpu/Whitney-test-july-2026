import { useEffect, type ReactNode } from "react";
import { useInView } from "../hooks/useInView";
import { speak } from "../lib/speech";

interface SectionProps {
  id: string;
  /** Short narration line spoken once when the section first scrolls into view. */
  narration?: string;
  className?: string;
  children: ReactNode;
}

/**
 * A full-width band of the infographic. Fires its narration line (browser TTS,
 * no-op when muted/unsupported) and an entrance animation the first time it
 * scrolls into view.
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
      <div className="section-inner">{children}</div>
    </section>
  );
}
