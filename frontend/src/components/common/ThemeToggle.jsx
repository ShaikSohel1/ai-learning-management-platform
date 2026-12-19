import React from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const OPTIONS = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];

/**
 * Compact 3-mode (Light / Dark / System) switcher in the TopBar & Navbar.
 */
export function ThemeToggle({ compact = false }) {
  const { theme, setTheme, cycleTheme } = useTheme();

  if (compact) {
    const activeOpt = OPTIONS.find((o) => o.id === theme) || OPTIONS[2];
    const ActiveIcon = activeOpt.icon;
    return (
      <button
        type="button"
        onClick={cycleTheme}
        title={`Theme: ${activeOpt.label} (click to switch)`}
        aria-label={`Current theme ${activeOpt.label}. Click to cycle theme`}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-hairline bg-surface text-ink-secondary transition-colors hover:border-hairline-hover hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/30"
      >
        <ActiveIcon size={15} />
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Theme mode"
      className="inline-flex items-center rounded-lg border border-hairline bg-elevated p-0.5"
    >
      {OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            title={`${opt.label} theme`}
            aria-label={`${opt.label} theme`}
            aria-pressed={active}
            className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/30 ${
              active
                ? "bg-surface text-ink shadow-xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <Icon size={13} />
          </button>
        );
      })}
    </div>
  );
}

export default ThemeToggle;
