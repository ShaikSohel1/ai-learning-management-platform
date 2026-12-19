import React, { useMemo } from "react";
import { useTheme } from "../../context/ThemeContext";

export const TOOLTIP_WRAPPER_STYLE = {
  outline: "none",
  transition: "transform 160ms cubic-bezier(0.22, 1, 0.36, 1)",
  willChange: "transform",
};

/**
 * Memoized custom Recharts tooltip styled cleanly with Tailwind CSS.
 * Renders crisp tabular numbers, color indicators, and GPU-friendly blur/border surfaces.
 */
export const ChartTooltip = React.memo(function ChartTooltip({
  active,
  payload,
  label,
  valueSuffix = "",
}) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none min-w-[132px] rounded-xl border border-zinc-200 bg-white/95 px-3 py-2 text-xs text-zinc-900 shadow-md backdrop-blur-sm transition-all duration-150 ease-out will-change-transform dark:border-white/15 dark:bg-[#121317]/95 dark:text-zinc-100 dark:shadow-lg">
      {label !== undefined && label !== null && label !== "" && (
        <div className="mb-1.5 border-b border-zinc-200/80 pb-1 font-mono text-[11px] font-medium text-zinc-500 dark:border-white/10 dark:text-zinc-400">
          {label}
        </div>
      )}
      <div className="flex flex-col gap-1">
        {payload.map((entry, idx) => (
          <div
            key={`${entry.dataKey || entry.name || "series"}-${idx}`}
            className="flex items-center justify-between gap-4 font-mono text-[11.5px]"
          >
            <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: entry.color || "#ea580c" }}
              />
              <span>{entry.name || entry.dataKey}</span>
            </span>
            <span className="font-semibold text-zinc-950 tabular-nums dark:text-white">
              {entry.value}
              {valueSuffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
});

/**
 * Shared memoized Recharts cursor & activeDot configurations keyed off active theme.
 */
export function useChartInteraction() {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";

  return useMemo(
    () => ({
      isLight,
      barCursor: {
        fill: isLight ? "rgba(9, 9, 11, 0.04)" : "rgba(255, 255, 255, 0.05)",
        radius: 6,
      },
      lineCursor: {
        stroke: isLight ? "rgba(9, 9, 11, 0.16)" : "rgba(255, 255, 255, 0.15)",
        strokeWidth: 1,
        strokeDasharray: "3 3",
      },
      areaActiveDot: {
        r: 4.5,
        strokeWidth: 2,
        stroke: isLight ? "#ffffff" : "#0d0e11",
        fill: "#ea580c",
      },
      anomalyActiveDot: {
        r: 4.5,
        strokeWidth: 2,
        stroke: isLight ? "#ffffff" : "#0d0e11",
        fill: "#dc2626",
      },
      wrapperStyle: TOOLTIP_WRAPPER_STYLE,
    }),
    [isLight]
  );
}

export default ChartTooltip;
