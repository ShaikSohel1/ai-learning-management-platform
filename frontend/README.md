# Tracepath Frontend

The **Tracepath** frontend is built with **React 18.3**, **Vite 5.4**, and **Tailwind CSS 4.3**, styled exclusively with Tailwind utility classes and semantic CSS theme tokens.

---

## Design System & Shared Primitives

- **Styling (`src/index.css`):** Tailwind CSS v4 (`@import "tailwindcss";`, `@custom-variant dark (&:where(.dark, .dark *));`) with `--th-*` variables and `@theme` tokens for Light and Dark modes (no separate component CSS files).
- **Theming (`src/context/ThemeContext.jsx`, `src/components/common/ThemeToggle.jsx`):** Supports `light`, `dark`, and `system` modes persisted in `localStorage`.
- **Brand Mark (`src/components/Logo.jsx`, `public/favicon.svg`):** Geometric two-segment `"T"` path/node SVG paired with a two-tone `Space Grotesk` wordmark.
- **Halftone Graphics (`src/components/DotMatrixBackdrop.jsx`):** Lightweight `<canvas>` burnt-orange dot-matrix effects (`horizon`, `orb`, `frame`, `corner`) respecting `prefers-reduced-motion` and touch devices.
- **Shells:**
  - Public pages use `<Layout />` + sticky `<Navbar />`.
  - Authenticated pages use unified `<AppShell />` (`<Sidebar />`, `<TopBar />`, `<CommandPalette />` via `⌘K`, and `<PageHeader />`).
- **Data Visualizations (`src/components/common/ChartCard.jsx`, `ChartTooltip.jsx`):** Memoized Recharts tooltips and subtle theme-aware hover cursors.

---

## Routes (`src/App.jsx`)

| Route | Component | Access |
| :--- | :--- | :--- |
| `/` | `Landing` | Public |
| `/about` | `About` | Public |
| `/login` | `Login` | Public (redirects to `/dashboard` when signed in) |
| `/forgot-password` | `ForgotPassword` | Public |
| `/reset-password` | `ResetPassword` | Public |
| `/dashboard` | `Dashboard` | Authenticated (`<AppShell />`) |
| `/courses` | `Courses` | Authenticated (`<AppShell />`) |
| `/my-learning` | `MyLearning` | Authenticated (`<AppShell />`) |
| `/ai` | `AIAssistant` | Authenticated (`<AppShell />`) |
| `/knowledge` | `KnowledgeBase` | Authenticated (`<AppShell />`) |
| `/admin` | `AdminDashboard` | Authenticated + `ADMIN` role (`<AppShell />`) |

---

## Scripts

```bash
cd frontend
cp .env.example .env
npm install
npm run dev      # Start Vite dev server on http://localhost:5173
npm run build    # Build production bundle into frontend/dist
npm run preview  # Preview production build
```
