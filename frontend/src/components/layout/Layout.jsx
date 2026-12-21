import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../Navbar";
import Footer from "./Footer";
import PageTransition from "./PageTransition";

/**
 * Persistent shared layout shell for all public & multi-page Tracepath routes.
 * Keeps Navbar and Footer static while fading page content via PageTransition.
 */
export function Layout({ children, maxWidth = false }) {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-canvas text-ink">
      <Navbar />

      <main
        className={
          maxWidth
            ? "mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 sm:px-6"
            : "w-full min-w-0 flex-1"
        }
      >
        <PageTransition>{children || <Outlet />}</PageTransition>
      </main>

      <Footer />
    </div>
  );
}

export default Layout;
