import React, { useState } from "react";
import { Bot, ChevronRight, Wrench, Clock, ShieldCheck } from "lucide-react";
import Badge from "./Badge";

export function AgentReasoningNode({ step, stepIndex }) {
  const [collapsed, setCollapsed] = useState(false);

  if (!step) return null;

  return (
    <div className="mb-2.5 rounded-2xl border border-hairline bg-surface px-4 py-3.5">
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        aria-expanded={!collapsed}
        className="flex w-full cursor-pointer items-center justify-between text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-hairline bg-elevated font-mono text-xs font-semibold text-accent-label tabular-nums">
            {stepIndex + 1}
          </div>

          <div>
            <h4 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <Bot size={14} className="text-accent" />
              {step.agent_name || "Specialized Agent"}
            </h4>
            <span className="mt-0.5 flex items-center gap-2 font-mono text-xs text-ink-muted tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Clock size={11} />
                {step.execution_time_ms || 120}ms
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck size={11} />
                {step.confidence_score || 95}% Confidence
              </span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant={step.confidence_score >= 90 ? "verified" : "glow"}>
            {step.confidence_score >= 90 ? "Verified" : "Active"}
          </Badge>
          <ChevronRight
            size={16}
            className={`text-ink-muted transition-transform duration-150 ${
              collapsed ? "" : "rotate-90"
            }`}
          />
        </div>
      </button>

      {!collapsed && (
        <div className="mt-3 border-t border-hairline pt-3">
          <p className="mb-2 text-sm leading-relaxed text-ink-secondary">
            {step.reasoning}
          </p>

          {step.tool_calls && step.tool_calls.length > 0 && (
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-emerald/25 bg-emerald/10 px-3 py-2 font-mono text-xs text-emerald">
              <Wrench size={14} className="shrink-0" />
              <div>
                <strong>Tools:</strong> {step.tool_calls.map((t) => t.tool_name || t).join(", ")}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AgentReasoningNode;
