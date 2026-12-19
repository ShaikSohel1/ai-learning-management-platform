import React from "react";

/**
 * Stylized geometric "T" path/node logo mark + Space Grotesk wordmark for Tracepath.
 * Two-segment silhouette: rounded top trace bar terminating in a burnt-orange target node,
 * paired with a centered stem that steps cleanly downward along a traced route.
 */
export function Logo({
  showText = true,
  variant = "accent",
  text = "Tracepath",
  className = "h-6 w-auto text-zinc-950 dark:text-white",
}) {
  const isAccent = variant === "accent";
  const accentFill = isAccent ? "#f97316" : "currentColor";

  return (
    <span
      className={`inline-flex items-center gap-2.5 leading-none select-none ${className}`}
    >
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="h-full w-auto shrink-0"
      >
        {/* Top trace bar with negative-space gap before target node */}
        <rect x="2.5" y="4.5" width="16.5" height="4" rx="2" fill="currentColor" />
        <circle cx="23.5" cy="6.5" r="2.4" fill={accentFill} />

        {/* Centered traced stem stepping cleanly forward at the foot */}
        <path
          d="M 13.5 12.5 V 19.2 L 17.2 22.9"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showText && (
        <span className="font-display text-[17px] leading-none tracking-[-0.04em]">
          {text === "Tracepath" ? (
            <>
              <span className="font-bold text-zinc-950 dark:text-white">
                Trace
              </span>
              <span
                className={
                  isAccent
                    ? "font-medium text-zinc-500 dark:text-zinc-400"
                    : "font-medium opacity-70"
                }
              >
                path
              </span>
            </>
          ) : (
            <span className="font-bold text-current">{text}</span>
          )}
        </span>
      )}
    </span>
  );
}

export default Logo;
