import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * Safari-optimized editorial route transition keyed by pathname.
 * Animates strictly GPU-composited transform (translate3d) and opacity,
 * promotes the layer only while animating, and respects prefers-reduced-motion.
 */
export function PageTransition({ children, className = "" }) {
  const { pathname } = useLocation();
  const [entered, setEntered] = useState(false);
  const [settled, setSettled] = useState(false);

  const reducedMotion =
    typeof window !== "undefined" &&
    (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });

    if (reducedMotion) {
      setEntered(true);
      setSettled(true);
      return undefined;
    }

    setEntered(false);
    setSettled(false);

    let settleTimer;
    const rafId = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setEntered(true);
        settleTimer = window.setTimeout(() => {
          setSettled(true);
        }, 310);
      });
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (settleTimer) {
        window.clearTimeout(settleTimer);
      }
    };
  }, [pathname, reducedMotion]);

  const style = reducedMotion
    ? undefined
    : {
        transform: entered
          ? "translate3d(0, 0, 0)"
          : "translate3d(0, 10px, 0)",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        willChange: settled ? "auto" : "transform, opacity",
      };

  return (
    <div
      key={pathname}
      style={style}
      className={`min-w-0 transition-[transform,opacity] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        entered || reducedMotion ? "opacity-100" : "opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default PageTransition;
