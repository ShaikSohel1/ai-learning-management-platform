import React, { useEffect, useRef, useState } from "react";

/**
 * Safari-optimized scroll-triggered fade-in wrapper powered by IntersectionObserver.
 * Animates strictly GPU-composited transform (translate3d) and opacity once,
 * promotes layer only during active animation, and respects prefers-reduced-motion.
 */
export function FadeIn({
  children,
  delay = 0,
  yOffset = 16,
  className = "",
}) {
  const ref = useRef(null);
  const reducedMotion =
    typeof window !== "undefined" &&
    (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

  const [visible, setVisible] = useState(reducedMotion);
  const [settled, setSettled] = useState(reducedMotion);

  const clampedDelay = Math.max(0, Math.min(Number(delay) || 0, 180));
  const clampedOffset = Math.max(0, Math.min(Number(yOffset) || 16, 20));

  useEffect(() => {
    if (visible || reducedMotion) return undefined;

    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      setSettled(true);
      return undefined;
    }

    let settleTimer;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.unobserve(entry.target);
            observer.disconnect();
            window.requestAnimationFrame(() => {
              setVisible(true);
              settleTimer = window.setTimeout(() => {
                setSettled(true);
              }, 550 + clampedDelay);
            });
            break;
          }
        }
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (settleTimer) {
        window.clearTimeout(settleTimer);
      }
    };
  }, [visible, reducedMotion, clampedDelay]);

  const style = reducedMotion
    ? undefined
    : {
        transform: visible
          ? "translate3d(0, 0, 0)"
          : `translate3d(0, ${clampedOffset}px, 0)`,
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        willChange: settled ? "auto" : "transform, opacity",
        transitionDelay: visible && clampedDelay > 0 ? `${clampedDelay}ms` : "0ms",
      };

  return (
    <div
      ref={ref}
      style={style}
      className={`min-w-0 transition-[transform,opacity] duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        visible || reducedMotion ? "opacity-100" : "opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default FadeIn;
