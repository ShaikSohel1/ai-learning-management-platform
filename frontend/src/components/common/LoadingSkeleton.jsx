import React from "react";

export function LoadingSkeleton({ height = "120px", count = 1, className = "" }) {
  const items = Array.from({ length: count });

  return (
    <div className="flex w-full flex-col gap-3">
      {items.map((_, i) => (
        <div
          key={i}
          className={`w-full animate-pulse rounded-2xl border border-hairline bg-gradient-to-r from-surface via-elevated to-surface ${className}`}
          style={{ height }}
        />
      ))}
    </div>
  );
}

export default LoadingSkeleton;
