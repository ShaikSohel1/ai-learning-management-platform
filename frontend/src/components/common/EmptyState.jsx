import React from "react";
import Button from "./Button";

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-hairline-hover bg-surface px-6 py-12 text-center">
      {Icon && (
        <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl border border-hairline bg-elevated text-accent">
          <Icon size={22} />
        </div>
      )}
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-[420px] text-sm text-ink-secondary">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <div className="mt-4">
          <Button variant="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export default EmptyState;
