import React from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Logo from "./Logo";

export function Layout({ children, maxWidth = true }) {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-canvas text-ink">
      <Navbar />

      <main className={maxWidth ? "mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 sm:px-6" : "min-w-0 flex-1"}>
        {children}
      </main>

      <footer className="border-t border-hairline">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-10">
          <Logo
            showText
            variant="accent"
            text="Tracepath"
            className="h-6 w-auto text-ink"
          />

          <div className="flex flex-wrap gap-6 text-sm text-ink-secondary">
            <Link to="/about" className="text-inherit no-underline hover:text-ink">
              About
            </Link>
            <Link to="/courses" className="text-inherit no-underline hover:text-ink">
              Courses
            </Link>
            <Link to="/dashboard" className="text-inherit no-underline hover:text-ink">
              Dashboard
            </Link>
            <Link to="/ai" className="text-inherit no-underline hover:text-ink">
              AI Tutor
            </Link>
            <Link to="/knowledge" className="text-inherit no-underline hover:text-ink">
              Knowledge Base
            </Link>
            <Link to="/login" className="text-inherit no-underline hover:text-ink">
              Log in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
