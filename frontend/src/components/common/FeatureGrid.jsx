import React from "react";
import { Link } from "react-router-dom";

/**
 * 3-column hairline feature grid matching the "What Basedash does." layout.
 */
export function FeatureGrid({ heading, subtitle, items = [], className = "" }) {
  return (
    <section className={`mx-auto max-w-7xl px-6 py-20 lg:py-24 ${className}`}>
      {(heading || subtitle) && (
        <div className="mb-14 text-center">
          {heading && (
            <h2 className="text-[clamp(2rem,4vw,3.15rem)] leading-[1.08] font-medium tracking-tight text-ink">
              {heading}
            </h2>
          )}
          {subtitle && (
            <p className="mx-auto mt-3.5 max-w-2xl text-[1.02rem] leading-relaxed text-ink-secondary">
              {subtitle}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-3">
        {items.map((item) => (
          <div key={item.title} className="border-t border-hairline pt-5">
            <h3 className="text-base font-semibold tracking-tight text-ink">
              {item.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
              {item.description}
            </p>
            {item.to && (
              <Link
                to={item.to}
                className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-ink no-underline transition-colors hover:text-accent-label focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
              >
                {item.linkLabel || item.title} →
              </Link>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export default FeatureGrid;
