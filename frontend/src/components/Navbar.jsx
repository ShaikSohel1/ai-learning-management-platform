import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import useAuth from "../hooks/useAuth";
import Logo from "./Logo";
import Button from "./common/Button";
import ThemeToggle from "./common/ThemeToggle";

export function Navbar() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: "Courses", to: token ? "/courses" : "/#features" },
    { label: "Dashboard", to: token ? "/dashboard" : "/#workspace" },
    { label: "AI Tutor", to: token ? "/ai" : "/#ai-tutor" },
    { label: "Knowledge", to: token ? "/knowledge" : "/#knowledge" },
    { label: "About", to: "/about" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-[62px] w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex min-w-0 shrink-0 items-center no-underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
        >
          <Logo showText variant="accent" className="h-6 w-auto text-ink" />
        </Link>

        <nav className="hidden min-w-0 items-center gap-4 lg:flex xl:gap-7" aria-label="Primary navigation">
          {navLinks.map((item) =>
            item.to.startsWith("/#") ? (
              <a
                key={item.label}
                href={item.to}
                className="whitespace-nowrap text-sm font-medium text-ink-secondary no-underline transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                className="whitespace-nowrap text-sm font-medium text-ink-secondary no-underline transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>

          {token ? (
            <>
              <span className="hidden text-[0.84rem] whitespace-nowrap text-ink-secondary xl:inline">
                {user?.name || "Workspace"}
              </span>
              <Button size="sm" variant="primary" className="shrink-0" onClick={() => navigate("/dashboard")}>
                Open Workspace
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden shrink-0 px-2.5 py-1.5 text-sm font-medium whitespace-nowrap text-ink-secondary no-underline transition-colors hover:text-ink sm:inline-block"
              >
                Log in
              </Link>
              <Button size="sm" variant="primary" className="shrink-0" onClick={() => navigate("/login?mode=register")}>
                Start free
              </Button>
            </>
          )}

          <button
            type="button"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-hairline bg-surface text-ink transition-colors hover:border-hairline-hover lg:hidden"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="flex flex-col gap-3 border-t border-hairline bg-canvas px-4 pt-4 pb-5 sm:px-6 lg:hidden">
          {navLinks.map((item) =>
            item.to.startsWith("/#") ? (
              <a
                key={item.label}
                href={item.to}
                className="text-sm font-medium text-ink-secondary no-underline hover:text-ink"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                className="text-sm font-medium text-ink-secondary no-underline hover:text-ink"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            )
          )}
          <div className="flex items-center justify-between border-t border-hairline pt-3">
            <span className="text-xs font-medium text-ink-muted">Appearance</span>
            <ThemeToggle />
          </div>
          <div className="flex gap-2.5 border-t border-hairline pt-3">
            {token ? (
              <Button size="sm" variant="primary" className="w-full" onClick={() => navigate("/dashboard")}>
                Open Workspace
              </Button>
            ) : (
              <>
                <Button size="sm" variant="secondary" className="flex-1" onClick={() => navigate("/login")}>
                  Log in
                </Button>
                <Button size="sm" variant="primary" className="flex-1" onClick={() => navigate("/login?mode=register")}>
                  Start free
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
