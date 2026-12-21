import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Database,
  Layers,
  Sparkles,
  Terminal,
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

const ROUTE_CARDS = [
  {
    eyebrow: "Platform",
    title: "Architecture & paths",
    description:
      "Explore how Spring Boot 4.2, PostgreSQL, and 8 autonomous study agents orchestrate structured engineering tracks.",
    to: "/platform",
    icon: Layers,
    cta: "Explore platform",
  },
  {
    eyebrow: "AI Tutor",
    title: "Guided reasoning & reviews",
    description:
      "Try prompt templates, inspect reasoning traces, and schedule weekly spaced-repetition review routines.",
    to: "/tutor",
    icon: Sparkles,
    cta: "Open AI Tutor",
  },
  {
    eyebrow: "Courses",
    title: "Catalog & syllabi",
    description:
      "Browse backend, AI systems, and architecture tracks with module-by-module breakdowns and difficulty filters.",
    to: "/courses",
    icon: BookOpen,
    cta: "Browse courses",
  },
  {
    eyebrow: "Analytics",
    title: "Mastery telemetry",
    description:
      "Track completion velocity, study time allocation, and quiz accuracy logs with smooth interactive charts.",
    to: "/analytics",
    icon: BarChart3,
    cta: "View analytics",
  },
  {
    eyebrow: "Knowledge Base",
    title: "Documentation & API",
    description:
      "Read setup guides, REST endpoints, and RAG ingestion docs powered by Apache PDFBox, POI, and cosine search.",
    to: "/docs",
    icon: Database,
    cta: "Read docs",
  },
  {
    eyebrow: "Plans",
    title: "Simple pricing",
    description:
      "Compare Starter, Pro, and Enterprise workspaces with clear feature breakdowns and frequently asked questions.",
    to: "/pricing",
    icon: Terminal,
    cta: "View pricing",
  },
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
  const [demoMessages, setDemoMessages] = useState(INITIAL_DEMO_MESSAGES);
  const [demoInput, setDemoInput] = useState("");

  const sparkData = useMemo(() => SPARK_DATA[range], [range]);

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
      {/* Hero */}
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
              {token ? "Open Dashboard" : "Get started free"}
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => navigate("/platform")}
            >
              Explore platform
            </Button>
          </div>
        </div>

        {/* Preview Split Workspace */}
        <div className="relative isolate mx-auto mt-14 w-full max-w-[1140px]">
          <DotMatrixBackdrop
            variant="horizon"
            className="inset-x-[-10%] -top-24 bottom-auto h-[340px]"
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

      {/* Bento / Dedicated Pages Directory */}
      <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:py-22">
        <FadeIn>
          <div className="mb-12 flex flex-col items-start justify-between gap-4 border-b border-hairline pb-6 md:flex-row md:items-end">
            <div>
              <span className="mb-2 block font-mono text-[11px] font-medium tracking-[0.08em] text-accent-label uppercase">
                Explore Tracepath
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
          {ROUTE_CARDS.map((card, idx) => {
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
                      <span className="font-mono text-[11px] text-ink-muted uppercase tracking-[0.06em]">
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

      {/* Bottom CTA */}
      <section className="border-t border-hairline bg-surface/50 px-4 py-16 sm:px-6">
        <FadeIn>
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <h2 className="text-[clamp(1.75rem,3vw,2.4rem)] leading-[1.1] font-medium tracking-[-0.03em] text-ink">
              Start building verifiable engineering mastery today.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              Launch your workspace in seconds, connect internal docs for grounded answers, or explore the open-source architecture.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button size="lg" variant="primary" onClick={() => navigate("/get-started")}>
                Get started free
              </Button>
              <Button size="lg" variant="secondary" onClick={() => navigate("/docs")}>
                Read documentation
              </Button>
            </div>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}

export default HomePage;
