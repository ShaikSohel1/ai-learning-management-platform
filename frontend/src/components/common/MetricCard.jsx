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

export function MetricCard({ title, value, icon: Icon, trend, color = "orange", description }) {
  const iconClass = PALETTE[color] || PALETTE.orange;

  return (
    <Card className="relative px-4 py-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] font-medium tracking-[0.01em] text-ink-muted">
            {title}
          </span>
          <div className="mt-1 font-mono text-[1.4rem] font-semibold tracking-[-0.025em] text-ink tabular-nums">
            {value}
          </div>
        </div>

        {Icon && (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconClass}`}
          >
            <Icon size={15} />
          </div>
        )}
      </div>

      {(trend || description) && (
        <div className="mt-2.5 flex items-center justify-between gap-2">
          {trend && (
            <span className="text-[11px] font-medium text-emerald tabular-nums">{trend}</span>
          )}
          {description && (
            <span className="text-[11.5px] text-ink-muted">{description}</span>
          )}
        </div>
      )}
    </Card>
  );
}

export default MetricCard;
