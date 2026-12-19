# Tracepath Frontend Client Specification

This document details the **Tracepath** frontend application, built with **React 18.3**, **Vite 5.4**, **React Router 7**, **Recharts 3**, and **Tailwind CSS 4.3**.

---

## UI Architecture & Styling System

- **Tailwind CSS Only:** Component styling uses Tailwind CSS utility classes exclusively (legacy per-page `.css` files have been removed). `src/index.css` defines `@import "tailwindcss";`, `@custom-variant dark (&:where(.dark, .dark *));`, semantic `@theme` tokens, and Light/Dark CSS custom properties (`--th-canvas`, `--th-surface`, `--th-elevated`, `--th-hairline`, `--th-ink`, `--th-accent`).
- **Light / Dark / System Theming:** `ThemeContext.jsx` manages `light`, `dark`, and `system` modes persisted in `localStorage` and synchronized with `prefers-color-scheme`, surfaced via `ThemeToggle.jsx` in `<Navbar />`, `<TopBar />`, `<AuthLayout />`, and `<ProfileModal />`.
- **Brand Identity & Halftone Graphics:**
  - `src/components/Logo.jsx` renders the geometric two-segment `"T"` path/node SVG alongside the `Space Grotesk` wordmark (`mono` and `accent` variants), synced with `public/favicon.svg`.
  - `src/components/DotMatrixBackdrop.jsx` renders 60fps canvas-backed burnt-orange halftone particle fields (`horizon`, `orb`, `frame`, and `corner` variants), respecting `prefers-reduced-motion` and touch-only devices.
- **Dual Shell Architecture:**
  - **Public Marketing & Auth:** `Layout.jsx` + sticky `Navbar.jsx` (and `AuthLayout.jsx` for `/login`, `/forgot-password`, `/reset-password`).
  - **Authenticated Workspace (`<AppShell />`):** Wraps `/dashboard`, `/courses`, `/my-learning`, `/ai`, `/knowledge`, and `/admin` in a unified `Sidebar.jsx` + `TopBar.jsx` + `CommandPalette.jsx` (`⌘K`) + `PageHeader.jsx`.
- **Smooth Data Visualizations:** `ChartCard.jsx` and `ChartTooltip.jsx` wrap Recharts charts with `useMemo`-stabilized datasets, `React.memo` tooltips, GPU transform smoothing, and subtle theme-aware hover cursors.

```mermaid
graph TD
    App[App.jsx - React Router v7 & ThemeContext] --> PublicLayout[Layout + Navbar]
    App --> WorkspaceShell[AppShell - Sidebar + TopBar + CommandPalette]

    PublicLayout --> Landing[Landing /]
    PublicLayout --> About[About /about]
    App --> Auth[AuthLayout - Login / Forgot / Reset Password]

    WorkspaceShell --> Dashboard[Dashboard /dashboard]
    WorkspaceShell --> Courses[Courses /courses]
    WorkspaceShell --> MyLearning[MyLearning /my-learning]
    WorkspaceShell --> AIAssistant[AIAssistant /ai]
    WorkspaceShell --> KnowledgeBase[KnowledgeBase /knowledge]
    WorkspaceShell --> AdminDashboard[AdminDashboard /admin]

    TopBar --> SystemService[systemService -> GET /health/ai]
    SystemService --> ProviderBadge[Active AI Provider & Model Pill]
```

---

## Dynamic Provider Status Integration

`TopBar.jsx` queries `systemService.getSystemInfo()` to display the live active provider and model pill in the workspace header, alongside notifications, `⌘K` command search, and the theme mode toggle.
