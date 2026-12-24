import React from "react";
import { Link } from "react-router-dom";
import Logo from "../Logo";
import DotMatrixBackdrop from "../DotMatrixBackdrop";
import PageTransition from "../layout/PageTransition";
import ThemeToggle from "./ThemeToggle";

/**
 * Minimal full-screen Auth shell adapting seamlessly between Light (#f6f7f9) and Dark (#08090a).
 */
export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}) {
  return (
    <div className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-canvas px-6 py-12 text-ink">
      <DotMatrixBackdrop variant="corner" />

      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle compact />
      </div>

      <PageTransition className="relative z-10 w-full max-w-[380px]">
        <div className="relative mb-6 flex flex-col items-center text-center">
          <div className="pointer-events-none relative isolate mb-5 flex h-24 w-48 items-center justify-center">
            <DotMatrixBackdrop variant="orb" />
            <Link
              to="/"
              aria-label="Go to home"
              className="pointer-events-auto relative z-10 inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
            >
              <Logo showText={false} variant="accent" className="h-10 w-10 text-ink" />
            </Link>
          </div>

          <h1 className="text-[1.75rem] font-medium tracking-tight text-ink">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 text-sm text-ink-secondary">{subtitle}</p>
          )}
        </div>

        <div>{children}</div>

        {footer && (
          <div className="mt-8 text-center text-xs text-ink-secondary">
            {footer}
          </div>
        )}
      </PageTransition>
    </div>
  );
}

export default AuthLayout;
