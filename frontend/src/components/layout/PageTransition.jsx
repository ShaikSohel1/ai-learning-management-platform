import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * Editorial route transition keyed by pathname.
 * Scrolls to top immediately on navigation, then fades and settles content
 * from opacity-0 translate-y-1.5 to opacity-100 translate-y-0 over 330ms.
 */
export function PageTransition({ children, className = "" }) {
  const { pathname } = useLocation();
  const [entered, setEntered] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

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
        }, 360);
      });
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (settleTimer) {
        window.clearTimeout(settleTimer);
      }
    };
  }, [pathname]);

  return (
    <div
      key={pathname}
      className={`min-w-0 transition-[opacity,transform] duration-[330ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
        !settled ? "will-change-[opacity,transform]" : ""
      } ${
        entered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1.5"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default PageTransition;
