import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Search, Bell, Check, X, Command, Menu } from "lucide-react";
import useAuth from "../hooks/useAuth";
import notificationService from "../services/notificationService";
import systemService from "../services/systemService";
import CommandPalette from "./CommandPalette";
import ProfileModal from "./ProfileModal";
import ThemeToggle from "./common/ThemeToggle";

export function TopBar({ collapsed, onOpenMobileMenu }) {
  const location = useLocation();
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [showDrawer, setShowDrawer] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [systemInfo, setSystemInfo] = useState({
    provider: "AI Engine",
    model: "Active Model",
    healthy: true,
    status: "Operational",
  });

  useEffect(() => {
    systemService.getSystemInfo().then(setSystemInfo).catch(() => {});
  }, []);

  useEffect(() => {
    const handleGlobalShortcut = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleGlobalShortcut);
    return () => window.removeEventListener("keydown", handleGlobalShortcut);
  }, []);

  const fetchNotifications = async () => {
    try {
      const data = await notificationService.getNotifications();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      fetchNotifications();
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  const getPageTitle = () => {
    switch (location.pathname) {
      case "/dashboard":
        return "Learning Overview";
      case "/workspace/courses":
      case "/courses":
        return "Course Catalog";
      case "/ai":
        return "AI Tutor & Agents";
      case "/my-learning":
        return "My Learning";
      case "/knowledge":
        return "Knowledge Base";
      case "/admin":
        return "Admin Console";
      default:
        return "Workspace";
    }
  };

  const isHealthy = systemInfo.healthy !== false;

  return (
    <>
      <header
        className={`fixed top-0 right-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-hairline bg-canvas/85 px-4 backdrop-blur-md transition-[left] duration-200 sm:px-5 print:hidden ${
          collapsed ? "left-0 lg:left-[68px]" : "left-0 lg:left-[224px]"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-hairline bg-surface text-ink lg:hidden focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
          >
            <Menu size={17} />
          </button>

          <div className="flex items-center gap-2 truncate text-sm">
            <span className="hidden text-ink-muted sm:inline">workspace</span>
            <span className="hidden text-ink-tertiary sm:inline">/</span>
            <strong className="truncate font-semibold text-ink">{getPageTitle()}</strong>
          </div>

          <div
            title={`Active Provider: ${systemInfo.provider} | Model: ${systemService.formatModelName(systemInfo.model)}`}
            className={`hidden items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[11px] lg:inline-flex ${
              isHealthy
                ? "border-emerald/25 bg-emerald/10 text-emerald"
                : "border-amber/25 bg-amber/10 text-amber"
            }`}
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald shadow-[0_0_0_3px_rgba(16,185,129,0.16)]" />
            <span>
              {systemInfo.provider} · {systemService.formatModelName(systemInfo.model)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCmdOpen(true)}
          aria-label="Open command palette"
          className="hidden max-w-[320px] flex-1 cursor-pointer items-center justify-between gap-2.5 rounded-lg border border-hairline bg-surface px-3 py-1.5 text-left text-xs text-ink-muted transition-colors hover:border-hairline-hover md:flex focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
        >
          <span className="flex items-center gap-2 truncate">
            <Search size={14} className="shrink-0 text-ink-muted" />
            <span className="truncate">Search courses, AI Tutor, commands...</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded border border-hairline bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-ink-secondary">
            <Command size={10} /> K
          </span>
        </button>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <div className="sm:hidden">
            <ThemeToggle compact />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowDrawer(!showDrawer)}
              title="Notifications"
              aria-label="Toggle notifications"
              className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-hairline bg-surface text-ink-secondary transition-colors hover:border-hairline-hover hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-mono text-[10px] font-bold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {showDrawer && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-hairline bg-surface p-3.5">
                <div className="mb-2.5 flex items-center justify-between border-b border-hairline pb-2 text-xs font-semibold text-ink">
                  <span>Notifications ({unreadCount})</span>
                  <button
                    type="button"
                    aria-label="Close notifications"
                    onClick={() => setShowDrawer(false)}
                    className="cursor-pointer rounded p-0.5 text-ink-muted hover:text-ink"
                  >
                    <X size={15} />
                  </button>
                </div>

                {notifications.length === 0 ? (
                  <p className="py-4 text-center text-xs text-ink-muted">
                    No new notifications right now.
                  </p>
                ) : (
                  <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-lg border border-hairline px-3 py-2.5 text-xs ${
                          n.is_read ? "bg-surface" : "bg-elevated"
                        }`}
                      >
                        <div className="font-semibold text-ink">{n.title}</div>
                        <div className="mt-1 text-xs text-ink-secondary">
                          {n.message}
                        </div>
                        {!n.is_read && (
                          <button
                            type="button"
                            onClick={() => handleMarkRead(n.id)}
                            className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-md bg-zinc-950 px-2 py-1 text-[11px] font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                          >
                            <Check size={11} /> Mark read
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            title={user?.name || "User Profile"}
            aria-label="Open user profile"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-accent/25 bg-accent/10 font-mono text-xs font-semibold text-accent-label transition-colors hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
          >
            {initials}
          </button>
        </div>
      </header>

      <CommandPalette isOpen={cmdOpen} onClose={() => setCmdOpen(false)} />
      <ProfileModal isOpen={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  );
}

export default TopBar;
