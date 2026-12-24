import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * Safari-optimized route transition keyed by pathname.
 * Uses GPU-composited @keyframes pageEnter (transform: translate3d + opacity),
 * resets scroll to top on navigation, and respects prefers-reduced-motion.
 */
export function PageTransition({ children, className = "" }) {
  const { pathname } = useLocation();
  const [animating, setAnimating] = useState(true);

  const reducedMotion =
    typeof window !== "undefined" &&
    (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });

    if (reducedMotion) {
      setAnimating(false);
      return undefined;
    }

    setAnimating(true);
    const timer = window.setTimeout(() => {
      setAnimating(false);
    }, 280);

    return () => window.clearTimeout(timer);
  }, [pathname, reducedMotion]);

  const style = reducedMotion
    ? undefined
    : {
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        willChange: animating ? "transform, opacity" : "auto",
      };

  return (
    <div
      key={pathname}
      style={style}
      onAnimationEnd={() => setAnimating(false)}
      className={`min-w-0 ${reducedMotion ? "" : "animate-page-enter"} ${className}`}
    >
      {children}
    </div>
  );
}

export default PageTransition;
