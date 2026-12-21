import React, { useEffect, useRef, useState } from "react";

const Y_OFFSET_CLASSES = {
  0: "translate-y-0",
  4: "translate-y-1",
  8: "translate-y-2",
  12: "translate-y-3",
  16: "translate-y-4",
};

/**
 * Scroll-triggered editorial fade-in wrapper powered by IntersectionObserver.
 * Reveals once (once: true) with a silky 675ms ease-out settle and capped delay (<= 180ms).
 */
export function FadeIn({
  children,
  delay = 0,
  yOffset = 8,
  className = "",
}) {
  const ref = useRef(null);
  const reducedMotion =
    typeof window !== "undefined" &&
    (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

  const [visible, setVisible] = useState(reducedMotion);
  const [settled, setSettled] = useState(reducedMotion);

  const clampedDelay = Math.max(0, Math.min(Number(delay) || 0, 180));
  const hiddenTranslateClass =
    Y_OFFSET_CLASSES[yOffset] || "translate-y-2";

  useEffect(() => {
    if (visible) return undefined;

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
            window.requestAnimationFrame(() => {
              setVisible(true);
              settleTimer = window.setTimeout(() => {
                setSettled(true);
              }, 700 + clampedDelay);
            });
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -32px 0px",
      }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (settleTimer) {
        window.clearTimeout(settleTimer);
      }
    };
  }, [visible, clampedDelay]);

  return (
    <div
      ref={ref}
      style={
        !visible && clampedDelay > 0
          ? undefined
          : clampedDelay > 0
            ? { transitionDelay: `${clampedDelay}ms` }
            : undefined
      }
      className={`min-w-0 transition-[opacity,transform] duration-[675ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
        !settled ? "will-change-[opacity,transform]" : ""
      } ${
        visible
          ? "opacity-100 translate-y-0"
          : `opacity-0 ${hiddenTranslateClass}`
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default FadeIn;
