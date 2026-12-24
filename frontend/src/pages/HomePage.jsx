import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  GraduationCap,
  Layers,
  Lock,
  RefreshCw,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  UploadCloud,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import Button from "../components/common/Button";
import DemoWorkspaceButton from "../components/common/DemoWorkspaceButton";
import Badge from "../components/common/Badge";
import DotMatrixBackdrop from "../components/DotMatrixBackdrop";
import ChatPanel from "../components/common/ChatPanel";
import ChartTooltip, { useChartInteraction } from "../components/common/ChartTooltip";
import { PixelWord } from "../components/common/PixelText";
import FadeIn from "../components/common/FadeIn";
import useAuth from "../hooks/useAuth";

const SPARK_DATA = {
  "7d": [
    { label: "Mon", val: 78 },
    { label: "Tue", val: 81 },
    { label: "Wed", val: 84 },
    { label: "Thu", val: 86 },
    { label: "Fri", val: 88 },
  ],
  "30d": [
    { label: "Wk 1", val: 64 },
    { label: "Wk 2", val: 72 },
    { label: "Wk 3", val: 79 },
    { label: "Wk 4", val: 88 },
  ],
  all: [
    { label: "Q1", val: 48 },
    { label: "Q2", val: 63 },
    { label: "Q3", val: 77 },
    { label: "Q4", val: 88 },
  ],
};

const SUBJECT_BAR_DATA = [
  { name: "Wk 1", video: 4, reading: 2, practice: 3 },
  { name: "Wk 2", video: 3, reading: 3, practice: 4 },
  { name: "Wk 3", video: 5, reading: 2, practice: 5 },
  { name: "Wk 4", video: 4, reading: 4, practice: 6 },
];

const TRUST_HIGHLIGHTS = [
  {
    label: "3-Provider LLM Failover",
    value: "Groq · Gemini · OpenRouter",
    icon: RefreshCw,
  },
  {
    label: "JWT + RBAC Security",
    value: "Student · Instructor · Admin",
    icon: ShieldCheck,
  },
  {
    label: "Document Q&A / RAG",
    value: "Chunking + Cosine Similarity",
    icon: Database,
  },
  {
    label: "Production Architecture",
    value: "Java 21 · Spring Boot 4.2 · Postgres",
    icon: Server,
  },
];

const CORE_FEATURES = [
  {
    eyebrow: "AI Routing",
    title: "Multi-provider LLM failover",
    description:
      "Requests route automatically from Groq Llama 3.3 70B to Google Gemini and OpenRouter on rate limits or timeouts, keeping tutoring sessions uninterrupted.",
    to: "/tutor",
    icon: Sparkles,
    cta: "Explore AI Tutor",
  },
  {
    eyebrow: "Knowledge Base",
    title: "Document Q&A with RAG",
    description:
      "Ingest PDFs, DOCX guides, and Markdown specs with Apache PDFBox & POI. Documents are chunked and ranked via cosine similarity for cited answers.",
    to: "/docs",
    icon: Database,
    cta: "Read RAG docs",
  },
  {
    eyebrow: "Access Control",
    title: "Role-based workspaces",
    description:
      "Stateless JWT authentication paired with strict RBAC guards tailors views and permissions for Students, Instructors, and Platform Admins.",
    to: "/platform",
    icon: Lock,
    cta: "View platform",
  },
  {
    eyebrow: "Curriculum",
    title: "Course & progress tracking",
    description:
      "Manage enrollments, inspect syllabus modules, advance completion milestones, and generate printable completion credentials in one workspace.",
    to: "/courses",
    icon: BookOpen,
    cta: "Browse courses",
  },
  {
    eyebrow: "Telemetry",
    title: "Mastery & quiz analytics",
    description:
      "Track completion velocity, study time allocation by mode, and quiz accuracy logs with responsive, theme-aware Recharts visualizations.",
    to: "/analytics",
    icon: BarChart3,
    cta: "View analytics",
  },
  {
    eyebrow: "Plans",
    title: "Transparent team scaling",
    description:
      "Start free for individual study or scale to multi-team engineering organizations with custom LLM routing, SLAs, and audit controls.",
    to: "/pricing",
    icon: Terminal,
    cta: "Compare plans",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Upload Course Material",
    description:
      "Add syllabi, engineering handbooks, PDFs, DOCX files, or Markdown docs directly into your workspace Knowledge Base.",
    meta: "PDFBox · Apache POI · Markdown",
    icon: UploadCloud,
  },
  {
    step: "02",
    title: "AI Chunking & Routing",
    description:
      "Content is split into overlapping semantic chunks, embedded into 3072-dimension vectors, and routed across Groq, Gemini, or OpenRouter.",
    meta: "500-char chunks · Cosine search",
    icon: Cpu,
  },
  {
    step: "03",
    title: "Interactive Q&A & Progress",
    description:
      "Learners ask plain-English questions, receive cited answers, complete module milestones, and track mastery scores in real time.",
    meta: "Cited answers · Live KPIs",
    icon: GraduationCap,
  },
];

const ROLE_SHOWCASE = {
  student: {
    id: "student",
    label: "Students",
    badge: "Learner Workspace",
    headline: "Turn technical docs and courses into measurable mastery.",
    summary:
      "Enroll in curated tracks, study side-by-side with the AI Tutor, query uploaded documentation with citations, and earn verifiable completion certificates.",
    ctaLabel: "Explore Courses",
    ctaTo: "/courses",
    secondaryLabel: "Try AI Tutor",
    secondaryTo: "/tutor",
    highlights: [
      "Enroll in structured tracks & filter by skill level",
      "Ask the AI Tutor for roadmaps, drills, and gap analysis",
      "Track streak, mastery percentage, and module completion",
      "Export weekly review schedules & completion certificates",
    ],
    previewMetric: { label: "Avg Mastery", value: "88.4%", status: "On pace" },
  },
  instructor: {
    id: "instructor",
    label: "Instructors",
    badge: "Curriculum & RAG",
    headline: "Author structured courses backed by grounded AI.",
    summary:
      "Create and organize course modules, upload reference manuals to the Knowledge Base, and ensure learners get accurate answers anchored to your material.",
    ctaLabel: "View Platform",
    ctaTo: "/platform",
    secondaryLabel: "Read Docs",
    secondaryTo: "/docs",
    highlights: [
      "Create, edit, and structure multi-module technical courses",
      "Index PDF, DOCX, and Markdown specs into the vector store",
      "Monitor learner progress and completion rates by cohort",
      "Enforce citation-backed responses from approved sources",
    ],
    previewMetric: { label: "Indexed Docs", value: "42 specs", status: "Synced" },
  },
  admin: {
    id: "admin",
    label: "Admins",
    badge: "RBAC & Telemetry",
    headline: "Govern users, AI providers, and system health.",
    summary:
      "Manage workspace roles, monitor API endpoint traffic and LLM failover health, and audit database-backed learning metrics from a single console.",
    ctaLabel: "View Analytics",
    ctaTo: "/analytics",
    secondaryLabel: "Open Dashboard",
    secondaryTo: "/dashboard",
    highlights: [
      "Role-based access control (Student, Instructor, Admin)",
      "Live Spring Boot Actuator health & endpoint telemetry",
      "Rate limiting on authentication & AI tutor endpoints",
      "Flyway-managed PostgreSQL schema & audit readiness",
    ],
    previewMetric: { label: "API Uptime", value: "99.9%", status: "Verified" },
  },
};

const STACK_SPECS = [
  { layer: "Backend Runtime", tech: "Java 21 · Spring Boot 4.2.0", detail: "Stateless REST APIs & virtual-thread ready" },
  { layer: "Persistence & Migrations", tech: "PostgreSQL 17 · Flyway · JPA", detail: "Relational enrollments, logs & vector metadata" },
  { layer: "Security & Auth", tech: "Spring Security 7 · JWT · RBAC", detail: "Role-scoped endpoints & token validation" },
  { layer: "Frontend Interface", tech: "React 18 · Vite · Tailwind CSS v4", detail: "Theme-aware AppShell, Recharts & smooth motion" },
];

const FAILOVER_PIPELINE = [
  { tier: "Primary", provider: "Groq", model: "llama-3.3-70b-versatile", status: "Active", variant: "verified" },
  { tier: "Fallback 1", provider: "Google Gemini", model: "gemini-2.5-flash", status: "Standby", variant: "orange" },
  { tier: "Fallback 2", provider: "OpenRouter", model: "llama-3.3-70b-instruct:free", status: "Standby", variant: "outline" },
];

const INITIAL_DEMO_MESSAGES = [
  {
    sender: "user",
    text: "Plan my Spring Boot 4 and RAG study focus for this week",
  },
  {
    sender: "ai",
    thoughtLabel: "Thought for 2s",
    traceDetails: "Evaluated mastery telemetry and curriculum prerequisites.",
    text: "Prioritize **Spring Security 7** filter chains first (82% mastery), then complete the **Cosine Reranking** lab before Friday's checkpoint.",
    chips: ["Mastery Score · tracked", "RAG Citations · verified"],
  },
];

export function HomePage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const chartUi = useChartInteraction();

  const [range, setRange] = useState("30d");
  const [activeRole, setActiveRole] = useState("student");
  const [demoMessages, setDemoMessages] = useState(INITIAL_DEMO_MESSAGES);
  const [demoInput, setDemoInput] = useState("");

  const sparkData = useMemo(() => SPARK_DATA[range], [range]);
  const roleData = ROLE_SHOWCASE[activeRole];

  const handleDemoSend = (promptText) => {
    setDemoMessages((prev) => [
      ...prev,
      { sender: "user", text: promptText },
      {
        sender: "ai",
        thoughtLabel: "Analyzed for 1s",
        traceDetails: "Matched request against Tracepath tracks and active review queue.",
        text: `Recommended next step for **"${promptText}"**: open the **Courses** catalog or launch the full AI Tutor workspace to build a weekly drill.`,
        chips: ["Tracepath · verified path"],
      },
    ]);
    setDemoInput("");
  };

  return (
    <div className="bg-canvas text-ink">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden px-4 pt-18 pb-14 sm:px-6 lg:pt-22">
        <div className="relative z-10 mx-auto max-w-[780px] text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-3 py-1 font-mono text-[11px] font-medium text-ink-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Tracepath · Multi-Agent Learning Platform
          </div>
          <h1 className="text-[clamp(2.4rem,5.4vw,4.15rem)] leading-[1.06] font-medium tracking-[-0.035em] text-ink">
            <PixelWord text="Learning" accentIndices={[1, 2]} /> for the AI era
          </h1>
          <p className="mx-auto mt-5 mb-8 max-w-[600px] text-base leading-relaxed text-ink-secondary sm:text-[1.08rem]">
            Structured engineering roadmaps, a cited RAG knowledge base, and an AI tutor built around measurable mastery.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              variant="primary"
              onClick={() => navigate(token ? "/dashboard" : "/get-started")}
            >
              {token ? "Open Dashboard" : "Get Started"}
            </Button>
            {!token && <DemoWorkspaceButton size="lg" />}
            <Button
              size="lg"
              variant="secondary"
              onClick={() => navigate("/platform")}
            >
              Explore Features
            </Button>
          </div>
        </div>

        {/* Hero Product Preview Frame */}
        <div className="relative isolate mx-auto mt-14 w-full max-w-[1140px] overflow-hidden rounded-2xl">
          <DotMatrixBackdrop
            variant="frame"
            className="inset-0 h-full w-full"
          />

          <div className="relative z-10 grid grid-cols-1 overflow-hidden rounded-2xl border border-hairline bg-surface shadow-[0_20px_50px_rgba(0,0,0,0.06)] dark:shadow-[0_28px_80px_rgba(0,0,0,0.8)] xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="flex min-w-0 flex-col gap-3.5 border-b border-hairline p-4 sm:p-5 xl:border-r xl:border-b-0">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
                    <BookOpen size={14} />
                  </div>
                  <span className="text-[0.98rem] font-semibold text-ink">
                    Mastery overview
                  </span>
                </div>

                <div
                  className="inline-flex rounded-lg border border-hairline bg-elevated p-0.5"
                  role="group"
                  aria-label="Timeframe filter"
                >
                  {[
                    { id: "7d", label: "7d" },
                    { id: "30d", label: "30d" },
                    { id: "all", label: "All" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRange(opt.id)}
                      className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        range === opt.id
                          ? "bg-surface text-ink"
                          : "bg-transparent text-ink-muted hover:text-ink"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                <div className="min-w-0 overflow-hidden rounded-xl border border-hairline bg-canvas p-3.5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-ink-secondary">
                      Overall mastery
                    </span>
                    <Badge variant="verified" icon={CheckCircle2}>
                      Verified
                    </Badge>
                  </div>
                  <div className="mb-2 flex items-baseline gap-2.5">
                    <span className="text-[1.6rem] font-semibold text-ink tabular-nums">
                      88.4%
                    </span>
                    <span className="text-[11.5px] text-emerald tabular-nums">
                      +12.3%
                    </span>
                  </div>
                  <div className="h-[118px] w-full min-w-0 overflow-hidden">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={sparkData}>
                        <defs>
                          <linearGradient id="homeMasteryGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#ea580c" stopOpacity={0.3} />
                            <stop offset="100%" stopColor="#ea580c" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="label" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis domain={[0, 100]} hide />
                        <Tooltip
                          cursor={chartUi.lineCursor}
                          content={<ChartTooltip valueSuffix="%" />}
                          wrapperStyle={chartUi.wrapperStyle}
                          isAnimationActive
                          animationDuration={180}
                          animationEasing="ease-out"
                        />
                        <Area
                          type="monotone"
                          dataKey="val"
                          name="Mastery"
                          stroke="#ea580c"
                          strokeWidth={2}
                          fill="url(#homeMasteryGrad)"
                          activeDot={chartUi.areaActiveDot}
                          animationDuration={350}
                          animationEasing="ease-out"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="min-w-0 overflow-hidden rounded-xl border border-hairline bg-canvas p-3.5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-ink-secondary">
                      Study time by mode
                    </span>
                    <Link
                      to="/analytics"
                      className="text-[11.5px] font-medium text-accent-label no-underline hover:underline"
                    >
                      Analytics →
                    </Link>
                  </div>
                  <div className="mb-2 flex flex-wrap gap-3 text-[11px] text-ink-secondary">
                    <span className="inline-flex items-center gap-1"><span className="text-chart-orange">●</span> Video</span>
                    <span className="inline-flex items-center gap-1"><span className="text-chart-blue">●</span> Reading</span>
                    <span className="inline-flex items-center gap-1"><span className="text-chart-emerald">●</span> Practice</span>
                  </div>
                  <div className="h-[118px] w-full min-w-0 overflow-hidden">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={SUBJECT_BAR_DATA}>
                        <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip
                          cursor={chartUi.barCursor}
                          content={<ChartTooltip valueSuffix="h" />}
                          wrapperStyle={chartUi.wrapperStyle}
                          isAnimationActive
                          animationDuration={180}
                          animationEasing="ease-out"
                        />
                        <Bar dataKey="video" name="Video" stackId="a" fill="#ea580c" animationDuration={350} />
                        <Bar dataKey="reading" name="Reading" stackId="a" fill="#3b82f6" animationDuration={350} />
                        <Bar dataKey="practice" name="Practice" stackId="a" fill="#059669" radius={[3, 3, 0, 0]} animationDuration={350} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            <ChatPanel
              title="AI Tutor"
              messages={demoMessages}
              inputValue={demoInput}
              onInputChange={setDemoInput}
              onSend={handleDemoSend}
              placeholder="Ask about learning tracks..."
              className="min-h-[360px] min-w-0 rounded-none border-0 xl:min-h-[390px]"
            />
          </div>
        </div>
      </section>

      {/* 2. Quick Highlights / Trust Strip */}
      <section className="border-y border-hairline bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <FadeIn key={item.label} delay={idx * 45}>
                  <div className="flex items-start gap-3 rounded-xl border border-hairline bg-canvas p-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-elevated text-accent">
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">
                        {item.label}
                      </div>
                      <div className="mt-1 text-sm font-medium text-ink">
                        {item.value}
                      </div>
                    </div>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Core Features Grid (Expanded) */}
      <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:py-22">
        <FadeIn>
          <div className="mb-12 flex flex-col items-start justify-between gap-4 border-b border-hairline pb-6 md:flex-row md:items-end">
            <div>
              <span className="mb-2 block font-mono text-[11px] font-medium tracking-[0.08em] text-accent-label uppercase">
                Core Capabilities
              </span>
              <h2 className="text-[clamp(1.85rem,3.4vw,2.65rem)] leading-[1.08] font-medium tracking-[-0.03em] text-ink">
                Every capability, its own dedicated workspace.
              </h2>
            </div>
            <Link
              to="/get-started"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink no-underline transition-colors hover:text-accent-label"
            >
              Create free workspace <ArrowRight size={15} />
            </Link>
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CORE_FEATURES.map((card, idx) => {
            const Icon = card.icon;
            return (
              <FadeIn key={card.to} delay={(idx % 3) * 50} className="flex">
                <Link
                  to={card.to}
                  className="group flex w-full flex-col justify-between rounded-2xl border border-hairline bg-surface p-5 no-underline transition-colors duration-200 hover:border-hairline-hover"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-elevated text-accent">
                        <Icon size={16} />
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.06em] text-ink-muted uppercase">
                        {card.eyebrow}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold tracking-tight text-ink">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {card.description}
                    </p>
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors duration-200 group-hover:text-accent-label">
                    {card.cta} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </FadeIn>
            );
          })}
        </div>
      </section>

      {/* 4. How It Works (3-Step Flow) */}
      <section className="border-t border-hairline bg-surface/30">
        <div className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:py-22">
          <FadeIn>
            <div className="mb-12 max-w-2xl">
              <span className="mb-2 block font-mono text-[11px] font-medium tracking-[0.08em] text-accent-label uppercase">
                How It Works
              </span>
              <h2 className="text-[clamp(1.85rem,3.4vw,2.65rem)] leading-[1.08] font-medium tracking-[-0.03em] text-ink">
                From raw documentation to <PixelWord text="verified" accentIndices={[1, 4]} /> mastery.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
                Tracepath connects course ingestion, vector retrieval, and multi-agent tutoring in three predictable steps.
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <FadeIn key={item.step} delay={idx * 55} className="flex">
                  <div className="flex w-full flex-col justify-between rounded-2xl border border-hairline bg-surface p-6">
                    <div>
                      <div className="mb-5 flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-2.5 py-0.5 font-mono text-xs font-medium text-accent-label tabular-nums">
                          Step {item.step}
                        </span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-elevated text-ink-secondary">
                          <Icon size={16} />
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold tracking-tight text-ink">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                        {item.description}
                      </p>
                    </div>
                    <div className="mt-6 border-t border-hairline pt-3.5 font-mono text-[11.5px] text-ink-muted">
                      {item.meta}
                    </div>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Role-Based Experience Showcase */}
      <section className="border-t border-hairline">
        <div className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:py-22">
          <FadeIn>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="mb-2 block font-mono text-[11px] font-medium tracking-[0.08em] text-accent-label uppercase">
                  Role-Based Experience
                </span>
                <h2 className="text-[clamp(1.85rem,3.4vw,2.65rem)] leading-[1.08] font-medium tracking-[-0.03em] text-ink">
                  Tailored for every role in your workspace.
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Workspace roles"
                className="inline-flex flex-wrap gap-1 rounded-xl border border-hairline bg-elevated p-1"
              >
                {Object.values(ROLE_SHOWCASE).map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    role="tab"
                    aria-selected={activeRole === role.id}
                    onClick={() => setActiveRole(role.id)}
                    className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 ${
                      activeRole === role.id
                        ? "bg-surface text-ink"
                        : "bg-transparent text-ink-muted hover:text-ink"
                    }`}
                  >
                    {role.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 rounded-2xl border border-hairline bg-surface p-6 lg:grid-cols-[1.15fr_1fr] lg:p-8">
              <div className="flex flex-col justify-between gap-6">
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <Badge variant="orange" icon={Users}>
                      {roleData.badge}
                    </Badge>
                    <Badge variant="verified">RBAC Enforced</Badge>
                  </div>
                  <h3 className="text-2xl font-semibold tracking-tight text-ink">
                    {roleData.headline}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
                    {roleData.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => navigate(roleData.ctaTo)}
                  >
                    {roleData.ctaLabel}
                    <ArrowRight size={14} />
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => navigate(roleData.secondaryTo)}
                  >
                    {roleData.secondaryLabel}
                  </Button>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-canvas p-5">
                <div className="flex items-center justify-between border-b border-hairline pb-3.5">
                  <div>
                    <div className="font-mono text-[11px] text-ink-muted uppercase">
                      {roleData.previewMetric.label}
                    </div>
                    <div className="mt-0.5 font-mono text-xl font-semibold text-ink tabular-nums">
                      {roleData.previewMetric.value}
                    </div>
                  </div>
                  <Badge variant="verified">{roleData.previewMetric.status}</Badge>
                </div>

                <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                  {roleData.highlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-ink-secondary"
                    >
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 6. Architecture & Reliability Section */}
      <section className="border-t border-hairline bg-surface/30">
        <div className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:py-22">
          <FadeIn>
            <div className="mb-10 max-w-2xl">
              <span className="mb-2 block font-mono text-[11px] font-medium tracking-[0.08em] text-accent-label uppercase">
                Architecture & Reliability
              </span>
              <h2 className="text-[clamp(1.85rem,3.4vw,2.65rem)] leading-[1.08] font-medium tracking-[-0.03em] text-ink">
                Production engineering from database to failover.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
                Built on Java 21, Spring Boot 4.2, PostgreSQL 17, and React 18 with automatic 3-provider LLM failover and Flyway-verified migrations.
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Stack Table Card */}
            <FadeIn>
              <div className="h-full rounded-2xl border border-hairline bg-surface p-6">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Layers size={15} className="text-accent" />
                    Core Technology Stack
                  </div>
                  <Link
                    to="/docs"
                    className="text-xs font-medium text-accent-label no-underline hover:underline"
                  >
                    Architecture docs →
                  </Link>
                </div>

                <div className="flex flex-col divide-y divide-hairline">
                  {STACK_SPECS.map((spec) => (
                    <div
                      key={spec.layer}
                      className="flex flex-col justify-between gap-1 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="font-mono text-[11px] text-ink-muted uppercase">
                          {spec.layer}
                        </div>
                        <div className="mt-0.5 text-sm font-medium text-ink">
                          {spec.tech}
                        </div>
                      </div>
                      <span className="text-xs text-ink-secondary sm:text-right">
                        {spec.detail}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>

            {/* 3-Provider LLM Failover Pipeline Card */}
            <FadeIn delay={55}>
              <div className="h-full rounded-2xl border border-hairline bg-surface p-6">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <RefreshCw size={15} className="text-accent" />
                    3-Provider LLM Failover Pipeline
                  </div>
                  <Badge variant="verified">Auto-Failover</Badge>
                </div>

                <div className="flex flex-col gap-3">
                  {FAILOVER_PIPELINE.map((node, idx) => (
                    <div
                      key={node.provider}
                      className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-canvas px-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                          0{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-ink">
                              {node.provider}
                            </span>
                            <span className="font-mono text-[10.5px] text-ink-muted">
                              ({node.tier})
                            </span>
                          </div>
                          <div className="truncate font-mono text-xs text-ink-secondary">
                            {node.model}
                          </div>
                        </div>
                      </div>
                      <Badge variant={node.variant}>{node.status}</Badge>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-hairline bg-elevated/50 px-4 py-3 text-xs text-ink-secondary">
                  <FileText size={14} className="shrink-0 text-accent" />
                  <span>
                    RAG context chunks are injected prior to routing so every provider returns grounded citations.
                  </span>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* 7. Bottom CTA Band */}
      <section className="border-t border-hairline bg-surface/50 px-4 py-18 sm:px-6">
        <FadeIn>
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <span className="mb-3 font-mono text-[11px] font-medium tracking-[0.08em] text-accent-label uppercase">
              Ready to Start
            </span>
            <h2 className="text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.1] font-medium tracking-[-0.03em] text-ink">
              Start building verifiable engineering mastery today.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              Sign in to your workspace, explore the course catalog, or inspect the full Spring Boot + React codebase on GitHub.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button
                size="lg"
                variant="primary"
                onClick={() => navigate(token ? "/dashboard" : "/login")}
              >
                {token ? "Go to Dashboard" : "Log in to Workspace"}
                <ArrowRight size={15} />
              </Button>
              <a
                href="https://github.com/ShaikSohel1/ai-learning-management-platform"
                target="_blank"
                rel="noreferrer"
                className="no-underline"
              >
                <Button size="lg" variant="secondary">
                  View on GitHub
                  <ArrowUpRight size={15} />
                </Button>
              </a>
            </div>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}

export default HomePage;
