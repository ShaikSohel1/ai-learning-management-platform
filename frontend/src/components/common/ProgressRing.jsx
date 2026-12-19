import React from "react";

export function ProgressRing({
  size = 80,
  strokeWidth = 8,
  progress = 75,
  color = "var(--th-accent)",
  trackColor = "var(--th-hairline)",
  label,
}) {
  const clamped = Math.max(0, Math.min(100, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          stroke={trackColor}
          fill="transparent"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          style={{ strokeDashoffset, transition: "stroke-dashoffset 0.8s ease-in-out" }}
          strokeLinecap="round"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span
          className="font-mono font-bold text-ink tabular-nums"
          style={{ fontSize: `${size * 0.24}px` }}
        >
          {clamped}%
        </span>
        {label && (
          <span className="text-[0.68rem] font-semibold text-ink-muted">{label}</span>
        )}
      </div>
    </div>
  );
}

export default ProgressRing;
