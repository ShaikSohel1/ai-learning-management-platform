import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Sparkles,
  Database,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Zap,
  X,
} from "lucide-react";

import useAuth from "../hooks/useAuth";
import Logo from "./Logo";

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isAdmin = user?.role?.toLowerCase() === "admin";

  const navItems = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Courses", path: "/workspace/courses", icon: BookOpen },
    { label: "My Learning", path: "/my-learning", icon: GraduationCap },
    { label: "AI Tutor", path: "/ai", icon: Sparkles, badge: "AI" },
    { label: "Knowledge Base", path: "/knowledge", icon: Database },
    ...(isAdmin ? [{ label: "Admin Console", path: "/admin", icon: Settings }] : []),
  ];

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col justify-between border-r border-hairline bg-surface transition-all duration-200 print:hidden ${
          collapsed ? "w-[224px] lg:w-[68px]" : "w-[224px]"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div>
          <div className="flex h-14 items-center justify-between border-b border-hairline px-3.5">
            <Link
              to="/dashboard"
              className="flex items-center gap-2.5 text-ink no-underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
              onClick={() => setMobileOpen?.(false)}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-elevated">
                <Logo showText={false} variant="accent" className="h-4.5 w-4.5 text-ink" />
              </div>
              {!collapsed && (
                <div className="flex flex-col">
                  <span className="text-[0.95rem] leading-tight font-semibold text-ink">
                    Tracepath
                  </span>
                  <span className="font-mono text-[0.65rem] tracking-[0.06em] text-ink-muted">
                    WORKSPACE
                  </span>
                </div>
              )}
            </Link>

            <button
              type="button"
              className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-hairline bg-elevated text-ink-muted transition-colors hover:border-hairline-hover hover:text-ink lg:flex focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>

            <button
              type="button"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-hairline bg-elevated text-ink-muted transition-colors hover:text-ink lg:hidden"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation drawer"
            >
              <X size={15} />
            </button>
          </div>

          {!collapsed && (
            <div className="px-3.5 pt-4 pb-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-ink-muted uppercase">
              Platform
            </div>
          )}

          <nav className="flex flex-col gap-0.5 px-2.5 py-1.5" aria-label="Workspace navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen?.(false)}
                  title={collapsed ? item.label : ""}
                  className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-[13px] font-medium no-underline transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25 ${
                    collapsed ? "lg:justify-center lg:px-2" : ""
                  } ${
                    isActive
                      ? "border-hairline bg-elevated text-ink"
                      : "border-transparent text-ink-secondary hover:bg-elevated/60 hover:text-ink"
                  }`}
                >
                  <Icon
                    size={17}
                    className={`shrink-0 ${isActive ? "text-accent" : "text-ink-muted"}`}
                  />
                  {!collapsed && (
                    <div className="flex flex-1 items-center justify-between">
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="rounded-full border border-accent/25 bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-accent-label">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-hairline p-2.5">
          {!collapsed && (
            <div className="flex items-center gap-2 rounded-lg border border-hairline bg-elevated px-2.5 py-1.5 font-mono text-[11px] text-ink-secondary">
              <Zap size={12} className="shrink-0 text-accent" />
              <span>Multi-Agent Engine</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg border border-hairline bg-transparent px-2.5 py-1.5 text-[13px] font-medium text-ink-secondary transition-colors hover:border-danger/30 hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25 ${
              collapsed ? "lg:justify-center lg:px-2" : ""
            }`}
          >
            <LogOut size={16} />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
