import { useEffect, useRef, useState } from "react";

/**
 * Observe an element and report when it first scrolls into view. Once triggered
 * it stays `true` (used to fire one-shot entrance animations and narration).
 */
export function useInView<T extends HTMLElement>(
  options: IntersectionObserverInit = { threshold: 0.4 },
): { ref: React.RefObject<T>; inView: boolean } {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      // No observer support — reveal immediately.
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        // Reveal when the element enters view, OR when it has already been
        // scrolled past (top above the viewport) — a fast jump can skip the
        // intersecting state, and content must never stay stuck at opacity 0.
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          setInView(true);
          observer.disconnect();
        }
      }
    }, options);
    observer.observe(el);
    return () => observer.disconnect();
    // options is intentionally read once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ref, inView };
}
