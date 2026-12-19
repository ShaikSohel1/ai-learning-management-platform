import React from "react";

const BADGE_VARIANTS = {
  success: "bg-emerald/10 text-emerald border-emerald/25",
  emerald: "bg-emerald/10 text-emerald border-emerald/25",
  verified: "bg-emerald/10 text-emerald border-emerald/25",
  warning: "bg-amber/10 text-amber border-amber/25",
  amber: "bg-amber/10 text-amber border-amber/25",
  danger: "bg-danger/10 text-danger border-danger/25",
  rose: "bg-danger/10 text-danger border-danger/25",
  anomaly: "bg-danger/10 text-danger border-danger/25",
  glow: "bg-accent/10 text-accent-label border-accent/25",
  orange: "bg-accent/10 text-accent-label border-accent/25",
  purple: "bg-info/10 text-info border-info/25",
  indigo: "bg-info/10 text-info border-info/25",
  blue: "bg-info/10 text-info border-info/25",
  outline: "bg-elevated text-ink-secondary border-hairline",
};

export function Badge({ children, variant = "outline", icon: Icon, className = "" }) {
  const variantClass = BADGE_VARIANTS[variant] || BADGE_VARIANTS.outline;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-sans text-[11.5px] font-medium leading-tight whitespace-nowrap ${variantClass} ${className}`}
    >
      {Icon && <Icon size={12} />}
      {children}
    </span>
  );
}

export default Badge;
