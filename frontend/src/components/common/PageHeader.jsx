import React from "react";

/**
 * Standardized header bar shared across every authenticated inner page.
 */
export function PageHeader({
  kicker,
  title,
  subtitle,
  badge,
  actions,
  className = "",
}) {
  return (
    <div
      className={`flex flex-wrap items-end justify-between gap-3.5 border-b border-hairline pb-4 print:hidden ${className}`}
    >
      <div className="min-w-0">
        {kicker && (
          <div className="mb-1.5 font-mono text-[11px] font-medium tracking-[0.08em] text-accent-label uppercase">
            {kicker}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            {title}
          </h1>
          {badge}
        </div>
        {subtitle && (
          <p className="mt-1 text-sm text-ink-secondary">{subtitle}</p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </div>
  );
}

export default PageHeader;
