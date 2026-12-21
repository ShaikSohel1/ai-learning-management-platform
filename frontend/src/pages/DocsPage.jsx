import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Database,
  ExternalLink,
  Rocket,
  ShieldCheck,
  Terminal,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import FadeIn from "../components/common/FadeIn";

const DOC_SECTIONS = [
  {
    id: "getting-started",
    label: "Getting Started",
    icon: Rocket,
    badge: "Quickstart",
    title: "Run Tracepath locally",
    intro:
      "Tracepath pairs a React 18 + Vite + Tailwind CSS v4 frontend with a Spring Boot 4.2.0 REST API backed by PostgreSQL.",
    blocks: [
      {
        heading: "1. Start the backend API",
        description:
          "Run the Maven wrapper from backend-java/ with your PostgreSQL and JWT environment variables configured.",
        code: `cd backend-java
export SPRING_PROFILES_ACTIVE=dev
./mvnw spring-boot:run`,
      },
      {
        heading: "2. Start the frontend",
        description:
          "Install dependencies and launch the Vite development server from frontend/.",
        code: `cd frontend
npm install
npm run dev`,
      },
    ],
  },
  {
    id: "architecture",
    label: "Architecture",
    icon: BookOpen,
    badge: "Core",
    title: "System architecture",
    intro:
      "A clean separation between the public multi-page marketing shell and the authenticated workspace AppShell keeps navigation fast and consistent.",
    blocks: [
      {
        heading: "Frontend shell structure",
        description:
          "Public routes share Layout (Navbar, PageTransition, Footer). Authenticated routes share AppShell (Sidebar, TopBar, CommandPalette).",
        code: `frontend/src/
  components/layout/   # Layout, PageTransition, Footer
  components/common/   # PageHeader, Card, Button, Badge, ChartTooltip
  pages/               # Dedicated route views (HomePage, CoursesPage, DocsPage...)
  services/            # Axios API client & domain service modules`,
      },
      {
        heading: "Backend stack",
        description:
          "Spring Boot 4.2.0 on Java 21 with Spring Security stateless JWT filters, Spring Data JPA, Flyway migrations, and multi-provider AI orchestration (Groq, Gemini, OpenRouter).",
        code: `backend-java/
  src/main/java/       # Controllers, services, security, AI providers
  src/main/resources/  # application.yml & Flyway migrations`,
      },
    ],
  },
  {
    id: "api-reference",
    label: "API Reference",
    icon: Code2,
    badge: "REST",
    title: "Core REST endpoints",
    intro:
      "All workspace endpoints accept JSON payloads and authenticate via Bearer JWT tokens issued by /api/auth/login.",
    blocks: [
      {
        heading: "Key routes",
        description:
          "Common endpoints used by the Tracepath frontend service layer.",
        code: `POST   /api/auth/login          # Issue JWT access token
POST   /api/auth/register       # Create workspace account
GET    /api/auth/me             # Resolve authenticated profile
GET    /api/courses             # List available courses
POST   /api/enrollments         # Enroll in a course
POST   /api/ai/chat             # Query the AI Tutor
GET    /api/knowledge           # List indexed knowledge base docs`,
      },
    ],
  },
  {
    id: "rag-pipeline",
    label: "Knowledge Base",
    icon: Database,
    badge: "AI",
    title: "Document grounding & retrieval",
    intro:
      "Upload Markdown, PDF, or text documents into the workspace Knowledge Base so AI Tutor answers stay anchored to your team's real architecture and conventions.",
    blocks: [
      {
        heading: "Provider fallback order",
        description:
          "The backend configures primary and fallback LLM providers via environment variables so chats remain resilient.",
        code: `AI_PRIMARY_PROVIDER=GROQ
AI_FALLBACK_PROVIDERS=GEMINI,OPENROUTER`,
      },
    ],
  },
  {
    id: "authentication",
    label: "Authentication",
    icon: ShieldCheck,
    badge: "Security",
    title: "JWT & role-based access",
    intro:
      "Production deployments require a strong JWT_SECRET environment variable and enforce RBAC guards on admin routes.",
    blocks: [
      {
        heading: "Authenticated fetch example",
        description:
          "Attach the access token returned from login to workspace requests.",
        code: `curl -H "Authorization: Bearer $ACCESS_TOKEN" \\
  https://ai-learning-management-platform-1.onrender.com/api/auth/me`,
      },
    ],
  },
  {
    id: "deployment",
    label: "Deployment",
    icon: Terminal,
    badge: "Prod",
    title: "Render + Vercel setup",
    intro:
      "The Spring Boot Docker service runs on Render while the Vite SPA deploys to Vercel with client-side route rewrites.",
    blocks: [
      {
        heading: "Frontend environment variable",
        description:
          "Point Vercel at the live Render API origin and ensure SPA rewrites return index.html for nested routes.",
        code: `# Vercel Environment Variable
VITE_API_URL=https://ai-learning-management-platform-1.onrender.com

# frontend/vercel.json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}`,
      },
    ],
  },
];

export function DocsPage() {
  const [activeId, setActiveId] = useState(DOC_SECTIONS[0].id);
  const current =
    DOC_SECTIONS.find((section) => section.id === activeId) || DOC_SECTIONS[0];

  return (
    <div className="min-w-0">
      <PageHeader
        variant="hero"
        eyebrow="Documentation"
        title="Guides, architecture, and API reference."
        description="Everything you need to run Tracepath locally, integrate the Spring Boot 4.2 REST API, configure AI providers, and deploy to production."
        actions={
          <>
            <a
              href="https://github.com/ShaikSohel1/ai-learning-management-platform"
              target="_blank"
              rel="noreferrer"
              className="no-underline"
            >
              <Button variant="primary" size="md">
                View on GitHub
                <ExternalLink size={14} />
              </Button>
            </a>
            <Link to="/get-started" className="no-underline">
              <Button variant="secondary" size="md">
                Create account
              </Button>
            </Link>
          </>
        }
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
          {/* Sticky Sidebar */}
          <aside className="min-w-0 lg:sticky lg:top-20 lg:self-start">
            <Card className="p-2.5">
              <div className="px-2.5 pt-1 pb-2 font-mono text-[10.5px] font-semibold tracking-wider text-ink-muted uppercase">
                Reference
              </div>
              <nav
                className="flex flex-row gap-1 overflow-x-auto lg:flex-col"
                aria-label="Documentation sections"
              >
                {DOC_SECTIONS.map((section) => {
                  const Icon = section.icon;
                  const active = section.id === activeId;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => setActiveId(section.id)}
                      className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium whitespace-nowrap transition-colors ${
                        active
                          ? "border-hairline bg-elevated text-ink"
                          : "border-transparent text-ink-secondary hover:bg-elevated/50 hover:text-ink"
                      }`}
                    >
                      <Icon
                        size={14}
                        className={active ? "text-accent" : "text-ink-muted"}
                      />
                      <span>{section.label}</span>
                    </button>
                  );
                })}
              </nav>
            </Card>
          </aside>

          {/* Content Panel */}
          <div className="min-w-0 flex flex-col gap-5">
            <FadeIn>
              <Card className="p-6">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <Badge variant="orange">{current.badge}</Badge>
                <span className="font-mono text-[11px] text-ink-muted">
                  docs / {current.id}
                </span>
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-ink">
                {current.title}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-secondary">
                {current.intro}
              </p>

              <div className="mt-6 flex flex-col gap-6">
                {current.blocks.map((block) => (
                  <div key={block.heading} className="border-t border-hairline pt-5">
                    <h3 className="text-sm font-semibold text-ink">
                      {block.heading}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {block.description}
                    </p>
                    <pre className="mt-3 overflow-x-auto rounded-xl border border-hairline bg-canvas p-4 font-mono text-[12px] leading-relaxed text-ink">
                      <code>{block.code}</code>
                    </pre>
                  </div>
                ))}
              </div>
              </Card>
            </FadeIn>

            <FadeIn delay={55}>
              <Card className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  Ready to explore the platform?
                </h3>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Jump into the interactive course catalog or test the AI Tutor
                  workspace.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link to="/platform" className="no-underline">
                  <Button variant="secondary" size="sm">
                    Platform overview
                  </Button>
                </Link>
                <Link to="/courses" className="no-underline">
                  <Button variant="primary" size="sm">
                    Browse courses
                    <ArrowRight size={13} />
                  </Button>
                </Link>
              </div>
              </Card>
            </FadeIn>
          </div>
        </div>
      </section>
    </div>
  );
}

export default DocsPage;
