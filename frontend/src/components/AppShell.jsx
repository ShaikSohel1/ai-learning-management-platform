import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import PageTransition from "./layout/PageTransition";

/**
 * Single unified AppShell for all authenticated workspace routes.
 */
export function AppShell({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-dvh overflow-x-clip bg-canvas text-ink">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <TopBar collapsed={collapsed} onOpenMobileMenu={() => setMobileOpen(true)} />
      <main
        className={`min-w-0 flex-1 bg-canvas px-4 pt-[72px] pb-10 transition-[margin] duration-200 sm:px-5 lg:px-6 print:ml-0 print:bg-white print:p-0 print:text-black ${
          collapsed ? "lg:ml-[68px]" : "lg:ml-[224px]"
        }`}
      >
        <div className="mx-auto w-full max-w-[1400px]">
          <PageTransition>{children || <Outlet />}</PageTransition>
        </div>
      </main>
    </div>
  );
}

export default AppShell;
