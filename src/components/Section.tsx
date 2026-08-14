import { type ReactNode } from "react";
import { useInView } from "../hooks/useInView";

interface SectionProps {
  id: string;
  /** The one key idea of this section, shown as a bold takeaway up top. */
  keyPoint?: string;
  className?: string;
  children: ReactNode;
}

/**
 * A full-width band of the infographic. Runs an entrance animation the first
 * time it scrolls into view, and leads with its key takeaway.
 */
export function Section({ id, keyPoint, className, children }: SectionProps) {
  const { ref, inView } = useInView<HTMLElement>({ threshold: 0.35 });

  return (
    <section
      id={id}
      ref={ref}
      className={`section ${inView ? "in-view" : ""} ${className ?? ""}`}
    >
      <div className="section-inner">
        {keyPoint && (
          <div className="key-point">
            <span className="key-point-eyebrow">The takeaway</span>
            <p className="key-point-text">{keyPoint}</p>
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
