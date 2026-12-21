import React from "react";
import DotMatrixBackdrop from "../DotMatrixBackdrop";

/**
 * Shared header component across both authenticated AppShell routes (compact default)
 * and public Tracepath sub-pages (variant="hero" with hairline border and subtle grid backdrop).
 */
export function PageHeader({
  eyebrow,
  kicker,
  title,
  description,
  subtitle,
  badge,
  actions,
  variant = "workspace",
  className = "",
}) {
  const label = eyebrow || kicker;
  const body = description || subtitle;

  if (variant === "hero") {
    return (
      <section
        className={`relative isolate overflow-hidden border-b border-hairline bg-canvas ${className}`}
      >
        <DotMatrixBackdrop
          variant="horizon"
          className="inset-x-[-10%] -top-20 bottom-auto h-[260px] opacity-25 dark:opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--th-hairline)_1px,transparent_1px),linear-gradient(to_bottom,var(--th-hairline)_1px,transparent_1px)] bg-[size:48px_48px] opacity-25"
        />

        <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:py-16">
          <div className="max-w-3xl min-w-0">
            {label && (
              <div className="mb-3 inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.08em] text-accent-label uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {label}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[clamp(2rem,4vw,3.15rem)] leading-[1.08] font-medium tracking-[-0.03em] text-ink">
                {title}
              </h1>
              {badge}
            </div>
            {body && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-[1.05rem]">
                {body}
              </p>
            )}
          </div>

          {actions && (
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              {actions}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <div
      className={`flex flex-wrap items-end justify-between gap-3.5 border-b border-hairline pb-4 print:hidden ${className}`}
    >
      <div className="min-w-0">
        {label && (
          <div className="mb-1.5 font-mono text-[11px] font-medium tracking-[0.08em] text-accent-label uppercase">
            {label}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            {title}
          </h1>
          {badge}
        </div>
        {body && (
          <p className="mt-1 text-sm text-ink-secondary">{body}</p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </div>
  );
}

export default PageHeader;
