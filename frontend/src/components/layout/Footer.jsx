import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Logo from "../Logo";

const FOOTER_GROUPS = [
  {
    title: "Product",
    links: [
      { label: "Platform", to: "/platform" },
      { label: "AI Tutor", to: "/tutor" },
      { label: "Courses", to: "/courses" },
      { label: "Analytics", to: "/analytics" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", to: "/docs" },
      { label: "Pricing", to: "/pricing" },
      { label: "About", to: "/about" },
      {
        label: "GitHub",
        href: "https://github.com/ShaikSohel1/ai-learning-management-platform",
        external: true,
      },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", to: "/login" },
      { label: "Get started", to: "/get-started" },
      { label: "Dashboard", to: "/dashboard" },
      { label: "Forgot password", to: "/forgot-password" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-hairline bg-canvas">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-xs">
            <Link
              to="/"
              className="inline-flex items-center no-underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
            >
              <Logo showText variant="accent" text="Tracepath" className="h-6 w-auto text-ink" />
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              AI-native learning paths, cited knowledge search, and multi-agent mastery tracking built for engineering teams.
            </p>
          </div>

          {FOOTER_GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="mb-3 font-mono text-[11px] font-medium tracking-[0.06em] text-ink-muted uppercase">
                {group.title}
              </h3>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-sm">
                {group.links.map((item) => (
                  <li key={item.label}>
                    {item.external ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-ink-secondary no-underline transition-colors hover:text-ink"
                      >
                        {item.label}
                        <ArrowUpRight size={13} className="text-ink-muted" />
                      </a>
                    ) : (
                      <Link
                        to={item.to}
                        className="text-ink-secondary no-underline transition-colors hover:text-ink"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6 text-xs text-ink-muted">
          <span>© {new Date().getFullYear()} Tracepath. All rights reserved.</span>
          <span className="font-mono">React 18 · Tailwind CSS v4 · Spring Boot 4.2</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
