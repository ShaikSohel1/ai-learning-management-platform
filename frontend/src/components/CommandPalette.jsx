import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  BookOpen,
  Sparkles,
  Database,
  LayoutDashboard,
  Settings,
  GraduationCap,
  X,
  ArrowRight,
} from "lucide-react";
import useAuth from "../hooks/useAuth";

export function CommandPalette({ isOpen, onClose }) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase() === "admin";

  const actions = useMemo(
    () => [
      { title: "Dashboard Overview", subtitle: "View metrics, streak, and charts", path: "/dashboard", icon: LayoutDashboard, category: "Navigation" },
      { title: "AI Learning Assistant", subtitle: "Ask multi-agent AI platform", path: "/ai", icon: Sparkles, category: "AI Tools" },
      { title: "Course Catalog", subtitle: "Browse enterprise courses & labs", path: "/workspace/courses", icon: BookOpen, category: "Learning" },
      { title: "My Learning Workspace", subtitle: "Track progress & certificates", path: "/my-learning", icon: GraduationCap, category: "Learning" },
      { title: "Knowledge Base (RAG)", subtitle: "Ingest & search vector store", path: "/knowledge", icon: Database, category: "AI Tools" },
      ...(isAdmin
        ? [{ title: "Enterprise Admin Panel", subtitle: "Monitor health, API metrics & users", path: "/admin", icon: Settings, category: "Admin" }]
        : []),
    ],
    [isAdmin]
  );

  const filtered = useMemo(
    () =>
      actions.filter(
        (a) =>
          a.title.toLowerCase().includes(query.toLowerCase()) ||
          a.subtitle.toLowerCase().includes(query.toLowerCase()) ||
          a.category.toLowerCase().includes(query.toLowerCase())
      ),
    [actions, query]
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        navigate(filtered[selectedIndex].path);
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, filtered, selectedIndex, navigate]);

  if (!isOpen) return null;

  const handleSelect = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/55 p-5 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[600px] overflow-hidden rounded-2xl border border-hairline bg-surface"
      >
        <div className="flex items-center gap-3 border-b border-hairline bg-surface px-5 py-4">
          <Search size={20} className="shrink-0 text-accent" />
          <input
            type="text"
            placeholder="Type a command or search workspace..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="flex-1 bg-transparent font-sans text-base text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <button
            type="button"
            aria-label="Close command palette"
            onClick={onClose}
            className="cursor-pointer rounded p-1 text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
          >
            <X size={18} />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto px-4 py-3">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-ink-muted">
              No matching commands or pages found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleSelect(item.path)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`mb-1 flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    isSelected
                      ? "border-hairline bg-elevated"
                      : "border-transparent bg-transparent hover:bg-elevated/60"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8.5 w-8.5 items-center justify-center rounded-md border border-hairline bg-surface text-accent">
                      <Icon size={16} />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-ink">{item.title}</div>
                      <div className="text-xs text-ink-muted">{item.subtitle}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-hairline bg-surface px-2 py-0.5 font-mono text-[0.7rem] text-ink-secondary">
                      {item.category}
                    </span>
                    <ArrowRight size={14} className="text-ink-muted" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex justify-between border-t border-hairline bg-elevated px-5 py-2.5 text-xs text-ink-muted">
          <span>
            Use <strong>↑ ↓</strong> and <strong>Enter</strong> to navigate
          </span>
          <span>
            Press <strong>ESC</strong> to dismiss
          </span>
        </div>
      </div>
    </div>
  );
}

export default CommandPalette;
