import React from "react";
import { CheckCircle2 } from "lucide-react";
import Card from "./Card";
import Badge from "./Badge";

export function ChartCard({ title, subtitle, children, action, verifiedLabel }) {
  return (
    <Card>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[0.94rem] font-semibold tracking-[-0.01em] text-ink">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {verifiedLabel && (
            <Badge variant="verified" icon={CheckCircle2}>
              {verifiedLabel}
            </Badge>
          )}
          {action}
        </div>
      </div>

      <div className="h-[220px] w-full min-w-0 overflow-hidden">{children}</div>
    </Card>
  );
}

export default ChartCard;
