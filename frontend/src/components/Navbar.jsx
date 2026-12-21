import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Menu, X, Layers, Sparkles, BarChart3 } from "lucide-react";
import useAuth from "../hooks/useAuth";
import Logo from "./Logo";
import Button from "./common/Button";
import ThemeToggle from "./common/ThemeToggle";

const PRODUCT_MENU = [
  {
    label: "Platform",
    description: "Architecture & learning-path explorer",
    to: "/platform",
    icon: Layers,
  },
  {
    label: "AI Tutor",
    description: "Prompt workspace & weekly review routines",
    to: "/tutor",
    icon: Sparkles,
  },
  {
    label: "Analytics",
    description: "Mastery metrics, charts & progress logs",
    to: "/analytics",
    icon: BarChart3,
  },
];

const TOP_LINKS = [
  { label: "Courses", to: "/courses" },
  { label: "Docs", to: "/docs" },
  { label: "Pricing", to: "/pricing" },
];

export function Navbar() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close all open menus whenever the route changes
  useEffect(() => {
    setProductOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProductOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isProductActive = PRODUCT_MENU.some((item) => pathname.startsWith(item.to));

  const navLinkClass = ({ isActive }) =>
    `whitespace-nowrap text-sm font-medium no-underline transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25 ${
      isActive ? "text-ink" : "text-ink-secondary hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-[62px] w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex min-w-0 shrink-0 items-center no-underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
        >
          <Logo showText variant="accent" className="h-6 w-auto text-ink" />
        </Link>

        <nav className="hidden min-w-0 items-center gap-5 lg:flex xl:gap-7" aria-label="Primary navigation">
          {/* Product Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setProductOpen((prev) => !prev)}
              aria-expanded={productOpen}
              aria-haspopup="menu"
              className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25 ${
                isProductActive || productOpen ? "text-ink" : "text-ink-secondary hover:text-ink"
              }`}
            >
              Product
              <ChevronDown
                size={14}
                className={`transition-transform duration-150 ${productOpen ? "rotate-180" : ""}`}
              />
            </button>

            {productOpen && (
              <div
                role="menu"
                className="absolute top-full left-0 mt-2.5 w-72 overflow-hidden rounded-xl border border-hairline bg-surface p-1.5 shadow-lg"
              >
                {PRODUCT_MENU.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      className={`flex items-start gap-3 rounded-lg px-3 py-2.5 no-underline transition-colors ${
                        active ? "bg-elevated text-ink" : "text-ink-secondary hover:bg-elevated hover:text-ink"
                      }`}
                    >
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-hairline bg-canvas text-accent">
                        <Icon size={14} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-ink">{item.label}</span>
                        <span className="block text-xs text-ink-muted">{item.description}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {TOP_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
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
                Dashboard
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
              <Button size="sm" variant="primary" className="shrink-0" onClick={() => navigate("/get-started")}>
                Get started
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
        <div className="flex flex-col gap-2 border-t border-hairline bg-canvas px-4 pt-4 pb-5 sm:px-6 lg:hidden">
          <div className="px-1 font-mono text-[10px] font-medium tracking-[0.08em] text-ink-muted uppercase">
            Product
          </div>
          {PRODUCT_MENU.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-2 py-1.5 text-sm font-medium no-underline transition-colors ${
                  isActive ? "bg-elevated text-ink" : "text-ink-secondary hover:bg-elevated hover:text-ink"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="mt-1 border-t border-hairline pt-2">
            {TOP_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `block rounded-lg px-2 py-1.5 text-sm font-medium no-underline transition-colors ${
                    isActive ? "bg-elevated text-ink" : "text-ink-secondary hover:bg-elevated hover:text-ink"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-hairline pt-3">
            <span className="text-xs font-medium text-ink-muted">Appearance</span>
            <ThemeToggle />
          </div>
          <div className="flex gap-2.5 border-t border-hairline pt-3">
            {token ? (
              <Button size="sm" variant="primary" className="w-full" onClick={() => navigate("/dashboard")}>
                Dashboard
              </Button>
            ) : (
              <>
                <Button size="sm" variant="secondary" className="flex-1" onClick={() => navigate("/login")}>
                  Log in
                </Button>
                <Button size="sm" variant="primary" className="flex-1" onClick={() => navigate("/get-started")}>
                  Get started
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
