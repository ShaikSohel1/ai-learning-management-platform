import React from "react";
import Card from "./Card";

const PALETTE = {
  emerald: "bg-emerald/10 text-emerald border-emerald/25",
  amber: "bg-amber/10 text-amber border-amber/25",
  rose: "bg-danger/10 text-danger border-danger/25",
  indigo: "bg-info/10 text-info border-info/25",
  blue: "bg-info/10 text-info border-info/25",
  orange: "bg-accent/10 text-accent border-accent/25",
};

export function StatCard({ title, value, icon: Icon, trend, color = "orange", description }) {
  const iconClass = PALETTE[color] || PALETTE.orange;

  return (
    <Card className="relative overflow-hidden px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="block font-mono text-[11px] font-medium tracking-[0.02em] text-ink-muted">
            {title}
          </span>
          <div className="mt-1.5 font-mono text-2xl font-semibold tracking-[-0.02em] text-ink tabular-nums">
            {value}
          </div>
          {description && (
            <div className="mt-1 text-xs text-ink-secondary">{description}</div>
          )}
        </div>

        {Icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${iconClass}`}
          >
            <Icon size={17} />
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-2.5 text-[11.5px] font-medium text-emerald tabular-nums">
          {trend}
        </div>
      )}
    </Card>
  );
}

export default StatCard;
