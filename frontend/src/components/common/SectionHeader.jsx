import React from "react";

export function SectionHeader({
  kicker,
  title,
  subtitle,
  action,
  align = "left",
  className = "",
}) {
  const isCentered = align === "center";

  return (
    <div
      className={`mb-6 ${
        isCentered
          ? "mx-auto max-w-3xl text-center"
          : "flex flex-wrap items-end justify-between gap-4"
      } ${className}`}
    >
      <div>
        {kicker && (
          <span className="mb-2.5 block text-xs font-medium tracking-[0.02em] text-accent-label">
            {kicker}
          </span>
        )}
        <h2 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
            {subtitle}
          </p>
        )}
      </div>
      {action && !isCentered && <div>{action}</div>}
    </div>
  );
}

export default SectionHeader;
