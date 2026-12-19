import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  FileText,
  GitBranch,
  Terminal,
  Code2,
  Sparkles,
  AlertCircle,
  BookOpen,
  Play,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
} from "recharts";

import Layout from "../components/Layout";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";
import DotMatrixBackdrop from "../components/DotMatrixBackdrop";
import FeatureGrid from "../components/common/FeatureGrid";
import { PixelWord } from "../components/common/PixelText";
import Logo from "../components/Logo";
import ChatPanel from "../components/common/ChatPanel";
import ChartTooltip, { useChartInteraction } from "../components/common/ChartTooltip";
import { PLATFORM_CAPABILITIES } from "./About";
import useAuth from "../hooks/useAuth";

const masterySparkData = {
  "7d": [
    { label: "Mon", val: 78 },
    { label: "Tue", val: 80 },
    { label: "Wed", val: 81 },
    { label: "Thu", val: 84 },
    { label: "Fri", val: 86 },
    { label: "Sat", val: 87 },
    { label: "Sun", val: 88.4 },
  ],
  "30d": [
    { label: "Wk 1", val: 68 },
    { label: "Wk 2", val: 74 },
    { label: "Wk 3", val: 79 },
    { label: "Wk 4", val: 83 },
    { label: "Wk 5", val: 86 },
    { label: "Now", val: 88.4 },
  ],
  all: [
    { label: "Q1", val: 54 },
    { label: "Q2", val: 66 },
    { label: "Q3", val: 77 },
    { label: "Q4", val: 88.4 },
  ],
};

const studyBySubjectData = [
  { name: "Wk 1", video: 4, reading: 2.5, practice: 3.5, quizzes: 1.5 },
  { name: "Wk 2", video: 4.5, reading: 3, practice: 4, quizzes: 1.8 },
  { name: "Wk 3", video: 5, reading: 2.8, practice: 4.5, quizzes: 2 },
  { name: "Wk 4", video: 4.2, reading: 3.2, practice: 5, quizzes: 2.2 },
  { name: "Wk 5", video: 5.4, reading: 3.1, practice: 5.2, quizzes: 2.5 },
  { name: "Wk 6", video: 6, reading: 3.5, practice: 5.8, quizzes: 2.8 },
];

const dropOffChartData = [
  { day: "Sep 14", score: 86 },
  { day: "Sep 18", score: 85 },
  { day: "Sep 22", score: 87 },
  { day: "Sep 26", score: 86 },
  { day: "Sep 28", score: 74 },
  { day: "Sep 30", score: 69 },
  { day: "Oct 4", score: 71 },
];

const cohortBarData = [
  { quarter: "Q1", backend: 62, ai: 51, cloud: 44 },
  { quarter: "Q2", backend: 74, ai: 65, cloud: 53 },
  { quarter: "Q3", backend: 83, ai: 77, cloud: 61 },
  { quarter: "Q4", backend: 91, ai: 86, cloud: 68 },
];

const terminalTabs = {
  cli: {
    label: "CLI",
    code: `$ tracepath sync --workspace engineering-track\n✓ Connected to Knowledge Base (3072-dim Cosine)\n\n> Why did quiz accuracy dip in Distributed Systems?\n\n● tracepath · analyze_mastery\n  Using modules.distributed_systems (verified)\n  Quiz accuracy dropped 14% on Raft consensus labs.\n  Recommended: 25m guided drill on leader election.`,
  },
  api: {
    label: "API",
    code: `curl -X POST https://api.tracepath.dev/agents/chat \\\n  -H "Authorization: Bearer $JWT_TOKEN" \\\n  -d '{"message": "Build my Spring Boot 3 study plan"}'\n\n{\n  "active_agent": "Career Planner Agent",\n  "overall_confidence": 94.2,\n  "recommended_action": { "course_id": 2 }\n}`,
  },
  vscode: {
    label: "VS Code",
    code: `// .vscode/tracepath.json\n{\n  "workspace": "enterprise-upskilling",\n  "tutorProvider": "groq+gemini-failover",\n  "ragCitations": true,\n  "syncProgressOnSave": true\n}`,
  },
  mcp: {
    label: "MCP",
    code: `$ claude mcp add tracepath --transport http \\\n  https://api.tracepath.dev/api/mcp\n✓ Connected to tracepath-tutor\n\n> Summarize my weak Java concurrency topics\n● tracepath · skill_gap_agent -> 3 modules flagged`,
  },
};

const initialDemoMessages = [
  {
    sender: "user",
    text: "Build me a learning overview for Spring Boot and AI systems over the last 30 days",
  },
  {
    sender: "ai",
    thoughtLabel: "Thought for 14s",
    traceDetails: "Queried EnrollmentService, SkillGapAgent, and RagService vector store (top_k=4).",
    text: "Done — your **Learning overview** is live across 3 active tracks.\n\nOne thing stood out: hands-on **Practice** hours increased 33% while quiz review gaps narrowed on microservices modules.",
    chips: ["Mastery Score · tracked metric", "Quiz Accuracy · tracked metric"],
  },
];

function StippleAvatar({ seed = 1 }) {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0 rounded-full border border-hairline bg-elevated text-ink"
    >
      <circle
        cx="32"
        cy="23"
        r="10"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray={seed === 1 ? "2 1.5" : "1.5 1.5"}
      />
      <path
        d="M16 54C16 43 23 37 32 37C41 37 48 43 48 54"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="2 2"
      />
      <circle cx="28" cy="22" r="1.3" fill="currentColor" />
      <circle cx="36" cy="22" r="1.3" fill="currentColor" />
      <path
        d="M28 27C30 28.5 34 28.5 36 27"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BandCopy({ kicker, title, description, ctaLabel, onCta, children }) {
  return (
    <div>
      <span className="mb-3 block text-xs font-medium tracking-[0.02em] text-accent-label">
        {kicker}
      </span>
      <h2 className="mb-4 text-[clamp(1.9rem,3.6vw,2.75rem)] leading-[1.1] font-medium tracking-[-0.03em] text-ink">
        {title}
      </h2>
      <p className="mb-6 max-w-[490px] text-[1.02rem] leading-relaxed text-ink-secondary">
        {description}
      </p>
      <Button variant="primary" icon={ArrowRight} onClick={onCta}>
        {ctaLabel}
      </Button>
      {children}
    </div>
  );
}

function Landing() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const chartUi = useChartInteraction();

  const [range, setRange] = useState("30d");
  const [courseFilter, setCourseFilter] = useState("All courses");
  const [demoMessages, setDemoMessages] = useState(initialDemoMessages);
  const [demoInput, setDemoInput] = useState("");
  const [activeTermTab, setActiveTermTab] = useState("cli");

  const band4SubjectData = useMemo(() => studyBySubjectData.slice(0, 5), []);
  const sparkData = useMemo(() => masterySparkData[range], [range]);

  const handleDemoSend = (promptText) => {
    const userMsg = { sender: "user", text: promptText };
    const aiReply = {
      sender: "ai",
      thoughtLabel: "Analyzed for 2s",
      traceDetails: "Evaluated active curriculum catalog + RAG knowledge chunks.",
      text: `Focused recommendation for **"${promptText}"**: prioritize **Advanced Spring Boot** (82% mastery) and complete the 20-minute RAG citations lab next.`,
      chips: ["Study Plan · verified path"],
    };
    setDemoMessages((prev) => [...prev, userMsg, aiReply]);
    setDemoInput("");
  };

  const activeRows = [
    { rank: 1, title: "Advanced Spring Boot", track: "Backend", mastery: "92%", delta: "+4%", lessons: "24" },
    { rank: 2, title: "Enterprise RAG Systems", track: "AI Agents", mastery: "84%", delta: "-6%", lessons: "18" },
    { rank: 3, title: "Distributed Architecture", track: "Systems", mastery: "89%", delta: "+11%", lessons: "15" },
  ].filter((r) => courseFilter === "All courses" || r.track === courseFilter);

  return (
    <Layout maxWidth={false}>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden px-4 pt-20 pb-14 sm:px-6">
        <div className="relative z-10 mx-auto max-w-[780px] text-center">
          <h1 className="text-[clamp(2.4rem,5.4vw,4.15rem)] leading-[1.06] font-medium tracking-[-0.035em] text-ink">
            <PixelWord text="Learning" accentIndices={[1, 2]} /> for the AI era
          </h1>
          <p className="mx-auto mt-5 mb-8 max-w-[600px] text-base leading-relaxed text-ink-secondary sm:text-[1.08rem]">
            AI-native courses, multi-agent study roadmaps, and a RAG knowledge base.
            Everything teams need to master modern engineering, in one crisp workspace.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              variant="primary"
              onClick={() => navigate(token ? "/dashboard" : "/login?mode=register")}
            >
              {token ? "Open Workspace" : "Start free"}
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => navigate(token ? "/courses" : "/login")}
            >
              Explore courses
            </Button>
          </div>
        </div>

        {/* Halftone Horizon + Split Interactive Workspace Preview */}
        <div id="workspace" className="relative isolate mx-auto mt-14 w-full max-w-[1140px]">
          <DotMatrixBackdrop
            variant="horizon"
            className="inset-x-[-10%] -top-24 bottom-auto h-[340px]"
          />

          <div className="relative z-10 grid grid-cols-1 overflow-hidden rounded-2xl border border-hairline bg-surface shadow-[0_20px_50px_rgba(0,0,0,0.08)] dark:shadow-[0_28px_80px_rgba(0,0,0,0.88)] xl:grid-cols-[minmax(0,1fr)_360px]">
            {/* Left Dashboard Preview */}
            <div className="flex min-w-0 flex-col gap-3.5 border-b border-hairline p-4 sm:p-5 xl:border-r xl:border-b-0">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
                    <BookOpen size={14} />
                  </div>
                  <span className="text-[0.98rem] font-semibold text-ink">
                    Learning overview
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div
                    className="inline-flex rounded-lg border border-hairline bg-elevated p-0.5"
                    role="group"
                    aria-label="Timeframe filter"
                  >
                    {[
                      { id: "7d", label: "7 days" },
                      { id: "30d", label: "30 days" },
                      { id: "all", label: "All time" },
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

                  <select
                    aria-label="Filter preview track"
                    value={courseFilter}
                    onChange={(e) => setCourseFilter(e.target.value)}
                    className="rounded-lg border border-hairline bg-elevated px-2.5 py-1.5 text-xs text-ink focus:outline-none focus-visible:ring-1 focus-visible:ring-ink/25"
                  >
                    <option value="All courses">All courses</option>
                    <option value="Backend">Backend</option>
                    <option value="AI Agents">AI Agents</option>
                    <option value="Systems">Systems</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                <div className="min-w-0 overflow-hidden rounded-xl border border-hairline bg-canvas p-3.5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-ink-secondary">
                      Mastery Score · {courseFilter}
                    </span>
                    <Badge variant="verified" icon={CheckCircle2}>
                      Mastered
                    </Badge>
                  </div>
                  <div className="mb-2.5 flex items-baseline gap-2.5">
                    <span className="text-[1.65rem] font-semibold text-ink tabular-nums">
                      88.4%
                    </span>
                    <span className="text-[11.5px] text-emerald tabular-nums">
                      +12.3% (76.1%)
                    </span>
                  </div>
                  <div className="h-[118px] w-full min-w-0 overflow-hidden">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={sparkData}>
                        <defs>
                          <linearGradient id="landingMasteryGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#ea580c" stopOpacity={0.32} />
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
                          fill="url(#landingMasteryGrad)"
                          activeDot={chartUi.areaActiveDot}
                          animationDuration={380}
                          animationEasing="ease-out"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="min-w-0 overflow-hidden rounded-xl border border-hairline bg-canvas p-3.5">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-xs font-medium text-ink-secondary">
                      Study time by subject
                    </span>
                    <Badge variant="verified" icon={CheckCircle2}>
                      Verified
                    </Badge>
                  </div>
                  <div className="mb-2.5 flex flex-wrap gap-3 text-[11px] text-ink-secondary">
                    <span className="inline-flex items-center gap-1"><span className="text-chart-orange">●</span> Video</span>
                    <span className="inline-flex items-center gap-1"><span className="text-chart-blue">●</span> Reading</span>
                    <span className="inline-flex items-center gap-1"><span className="text-chart-emerald">●</span> Practice</span>
                    <span className="inline-flex items-center gap-1"><span className="text-chart-pink">●</span> Quizzes</span>
                  </div>
                  <div className="h-[126px] w-full min-w-0 overflow-hidden">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={studyBySubjectData}>
                        <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip
                          cursor={chartUi.barCursor}
                          content={<ChartTooltip valueSuffix="h" />}
                          wrapperStyle={chartUi.wrapperStyle}
                          isAnimationActive
                          animationDuration={180}
                          animationEasing="ease-out"
                        />
                        <Bar dataKey="video" name="Video" stackId="a" fill="#ea580c" animationDuration={380} animationEasing="ease-out" />
                        <Bar dataKey="reading" name="Reading" stackId="a" fill="#3b82f6" animationDuration={380} animationEasing="ease-out" />
                        <Bar dataKey="practice" name="Practice" stackId="a" fill="#059669" animationDuration={380} animationEasing="ease-out" />
                        <Bar dataKey="quizzes" name="Quizzes" stackId="a" fill="#ec4899" radius={[3, 3, 0, 0]} animationDuration={380} animationEasing="ease-out" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="min-w-0 rounded-xl border border-hairline bg-canvas px-3.5 py-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[12.5px] font-medium text-ink">Active courses</span>
                  <Badge variant="verified" icon={CheckCircle2}>
                    Synced
                  </Badge>
                </div>
                <div className="w-full overflow-x-auto">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr>
                        <th className="border-b border-hairline px-2 py-2 text-left font-mono text-[11px] font-normal text-ink-muted">#</th>
                        <th className="border-b border-hairline px-2 py-2 text-left font-mono text-[11px] font-normal text-ink-muted">Course</th>
                        <th className="border-b border-hairline px-2 py-2 text-left font-mono text-[11px] font-normal text-ink-muted">Track</th>
                        <th className="border-b border-hairline px-2 py-2 text-left font-mono text-[11px] font-normal text-ink-muted">Mastery</th>
                        <th className="border-b border-hairline px-2 py-2 text-left font-mono text-[11px] font-normal text-ink-muted">7d Delta</th>
                        <th className="border-b border-hairline px-2 py-2 text-left font-mono text-[11px] font-normal text-ink-muted">Lessons</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeRows.map((row) => (
                        <tr key={row.rank}>
                          <td className="border-b border-hairline/60 px-2 py-2.5 text-ink-muted tabular-nums">{row.rank}</td>
                          <td className="border-b border-hairline/60 px-2 py-2.5 font-medium text-ink">{row.title}</td>
                          <td className="border-b border-hairline/60 px-2 py-2.5 text-ink-secondary">{row.track}</td>
                          <td className="border-b border-hairline/60 px-2 py-2.5 tabular-nums">{row.mastery}</td>
                          <td
                            className={`border-b border-hairline/60 px-2 py-2.5 tabular-nums ${
                              row.delta.startsWith("+") ? "text-emerald" : "text-danger"
                            }`}
                          >
                            {row.delta}
                          </td>
                          <td className="border-b border-hairline/60 px-2 py-2.5 tabular-nums">{row.lessons}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Split AI Tutor Panel */}
            <ChatPanel
              title="AI Tutor"
              messages={demoMessages}
              inputValue={demoInput}
              onInputChange={setDemoInput}
              onSend={handleDemoSend}
              placeholder="Ask about your courses..."
              className="min-h-[420px] min-w-0 rounded-none border-0 xl:min-h-[460px]"
            />
          </div>
        </div>
      </section>

      {/* Social Proof Strip */}
      <div className="mx-auto max-w-7xl px-6 pt-3 text-center">
        <p className="text-[12.5px] text-ink-muted">
          Built for engineering teams, bootcamps, and enterprise academies
        </p>
        <div className="mt-5 mb-2 flex flex-wrap items-center justify-center gap-x-11 gap-y-4 font-mono text-[0.95rem] font-semibold tracking-[-0.02em] text-ink-secondary">
          <span>Spring Boot 3</span>
          <span>Groq Llama 3.3</span>
          <span>Google Gemini</span>
          <span>PostgreSQL</span>
          <span>OpenRouter</span>
        </div>
      </div>

      {/* Band 1: Unified Knowledge Base */}
      <section id="knowledge" className="mx-auto max-w-7xl px-6 py-20 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative isolate flex min-w-0 items-center justify-center rounded-2xl p-6 sm:p-7">
            <DotMatrixBackdrop variant="frame" />
            <div className="relative z-10 w-full min-w-0 overflow-hidden rounded-2xl border border-hairline bg-surface">
              <div className="flex items-center justify-between border-b border-hairline bg-elevated px-4 py-2.5">
                <div className="flex items-center gap-2 font-mono text-xs text-ink">
                  <Database size={13} className="text-accent" />
                  <span>knowledge_chunks · pgvector</span>
                </div>
                <Badge variant="verified" icon={CheckCircle2}>
                  Synced
                </Badge>
              </div>

              <div className="divide-y divide-hairline">
                {[
                  {
                    icon: FileText,
                    name: "spring-boot-architecture.pdf",
                    meta: "142 chunks · PDF",
                    score: "0.94",
                  },
                  {
                    icon: BookOpen,
                    name: "rag-citations-spec.docx",
                    meta: "88 chunks · DOCX",
                    score: "0.91",
                  },
                  {
                    icon: Code2,
                    name: "distributed-systems.md",
                    meta: "64 chunks · Markdown",
                    score: "0.89",
                  },
                ].map((doc) => (
                  <div
                    key={doc.name}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-hairline bg-elevated text-ink-secondary">
                        <doc.icon size={14} />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-mono text-xs font-medium text-ink">
                          {doc.name}
                        </div>
                        <div className="text-[11px] text-ink-muted tabular-nums">
                          {doc.meta}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-emerald/25 bg-emerald/10 px-2 py-0.5 font-mono text-[11px] text-emerald tabular-nums">
                      cos {doc.score}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-hairline bg-canvas px-4 py-3">
                <div className="flex items-center justify-between gap-2 text-[11px] text-ink-muted">
                  <span className="flex items-center gap-1.5 font-mono text-accent-label">
                    <Sparkles size={11} /> Retrieved citation · Chunk #18
                  </span>
                  <span className="font-mono tabular-nums">3072-dim</span>
                </div>
                <p className="mt-1 mb-0 text-xs leading-relaxed text-ink-secondary">
                  “Multi-provider failover switches seamlessly across Groq, Gemini, and OpenRouter when upstream rate limits trigger.”
                </p>
              </div>
            </div>
          </div>

          <BandCopy
            kicker="Unified knowledge base"
            title={
              <>
                A unified learning <PixelWord text="hub" accentIndices={[1]} /> optimized for{" "}
                <PixelWord text="agents" accentIndices={[1, 2]} />
              </>
            }
            description="Ingest PDFs, DOCX manuals, architecture specs, and Markdown guides. Our RAG pipeline chunks, embeds, and indexes every document with verified source citations."
            ctaLabel="Explore Knowledge Base"
            onCta={() => navigate(token ? "/knowledge" : "/login")}
          >
            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <span className="mr-1 text-[12.5px] text-ink-muted">Import directly from</span>
              <span className="flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-hairline bg-surface text-ink-secondary" title="PDF Documents">
                <FileText size={15} />
              </span>
              <span className="flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-hairline bg-surface text-ink-secondary" title="GitHub Repos">
                <GitBranch size={15} />
              </span>
              <span className="flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-hairline bg-surface text-ink-secondary" title="Video Modules">
                <Play size={15} />
              </span>
              <span className="flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-hairline bg-surface text-ink-secondary" title="Markdown Notes">
                <Code2 size={15} />
              </span>
              <span className="flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-hairline bg-surface text-accent" title="Vector Index">
                <Database size={15} />
              </span>
            </div>
          </BandCopy>
        </div>
      </section>

      {/* Band 2: Self-Improving Context Engine */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-20 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <BandCopy
            kicker="Learner memory & skills"
            title={
              <>
                A self-improving <PixelWord text="context" accentIndices={[2, 3]} /> engine
              </>
            }
            description="Define competency paths, track skill gaps, and preserve study preferences across sessions. Eight specialized AI agents adapt every explanation to what you already know."
            ctaLabel="Explore AI Tutor"
            onCta={() => navigate(token ? "/ai" : "/login")}
          />

          <div className="relative isolate flex min-h-[340px] items-center justify-center">
            <DotMatrixBackdrop variant="orb" />
            <div className="relative z-10 flex w-full max-w-[460px] flex-col gap-3.5">
              <div className="rounded-xl border border-hairline bg-surface/95 p-3.5">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-mono text-[12.5px] text-ink">✳ enrollments</span>
                  <Badge variant="verified" icon={CheckCircle2}>Mastered</Badge>
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-1.5 font-mono text-xs text-ink-muted">
                  <span>Metric</span><span className="text-ink">mastery_pct</span>
                  <span>Track</span><span className="text-ink">spring_boot_3</span>
                  <span>Status</span><span className="text-ink">in_progress</span>
                </div>
              </div>

              <div className="w-[84%] self-end rounded-xl border border-hairline bg-surface/95 p-3.5">
                <span className="font-mono text-[11px] text-ink-muted">Skill · Quiz Prep</span>
                <div className="mt-1 text-[0.92rem] font-semibold text-ink">
                  System Design Drills
                </div>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Prioritize distributed caching &amp; SQL indexing labs before certification.
                </p>
              </div>

              <div className="w-[82%] rounded-xl border border-hairline bg-surface/95 p-3.5">
                <span className="flex items-center gap-1.5 text-[11.5px] text-emerald">
                  <CheckCircle2 size={12} /> Remembered
                </span>
                <div className="mt-1 text-[0.86rem] text-ink">
                  Prefers Java 21 examples and architecture diagrams.
                </div>
                <div className="mt-0.5 text-[11px] text-ink-muted">
                  Learned from multi-agent study session
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 3: Interoperable Terminal / API / MCP */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative isolate flex min-w-0 items-center justify-center rounded-2xl p-6 sm:p-7">
            <DotMatrixBackdrop variant="frame" />
            <div className="relative z-10 w-full min-w-0 overflow-hidden rounded-2xl border border-hairline bg-surface">
              <div className="flex flex-wrap gap-1 border-b border-hairline bg-elevated px-3 py-2" role="tablist" aria-label="Integration modes">
                {Object.entries(terminalTabs).map(([key, item]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activeTermTab === key}
                    onClick={() => setActiveTermTab(key)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 font-sans text-xs font-medium transition-colors ${
                      activeTermTab === key
                        ? "bg-surface text-ink"
                        : "bg-transparent text-ink-muted hover:text-ink"
                    }`}
                  >
                    <Terminal size={12} />
                    {item.label}
                  </button>
                ))}
              </div>
              <pre className="m-0 min-h-[200px] overflow-x-auto p-4 font-mono text-xs leading-relaxed text-ink">
                <code>{terminalTabs[activeTermTab].code}</code>
              </pre>
            </div>
          </div>

          <BandCopy
            kicker="Fully interoperable"
            title={
              <>
                Use our interface, <PixelWord text="or" accentIndices={[0]} /> plug in your{" "}
                <PixelWord text="own" accentIndices={[1]} /> agents
              </>
            }
            description="Call the Spring Boot REST API directly, export .ics study calendars and .csv progress reports, or query the multi-agent workflow engine from your developer workflow."
            ctaLabel="Open Agent Console"
            onCta={() => navigate(token ? "/ai" : "/login")}
          />
        </div>
      </section>

      {/* Band 4: Embedded AI Tutor Widget */}
      <section id="ai-tutor" className="mx-auto max-w-7xl px-6 py-20 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <BandCopy
            kicker="Embedded AI mentor"
            title={
              <>
                An AI <PixelWord text="tutor" accentIndices={[2]} /> inside every course
              </>
            }
            description="Keep study guidance right next to your coursework. Learners inspect progress, ask context-aware questions, and generate diagnostic practice without leaving their workspace."
            ctaLabel="Explore My Learning"
            onCta={() => navigate(token ? "/my-learning" : "/login")}
          />

          <div className="relative isolate min-w-0 rounded-2xl p-4 sm:p-5">
            <DotMatrixBackdrop variant="frame" />
            <div className="relative z-10 rounded-xl border border-hairline bg-surface p-4">
              <div className="mb-3.5 flex items-center justify-between border-b border-hairline pb-2.5">
                <span className="text-[12.5px] font-semibold text-ink">
                  Backend Track / Mastery Breakdown
                </span>
                <Badge variant="outline">Java 21</Badge>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-[1.2fr_1fr]">
                <div className="flex flex-col gap-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-hairline bg-canvas p-2.5">
                      <div className="text-[11px] text-ink-muted">Quiz accuracy</div>
                      <div className="text-[1.2rem] font-semibold text-ink tabular-nums">96.2%</div>
                      <div className="text-[11px] text-emerald tabular-nums">+4.1%</div>
                    </div>
                    <div className="rounded-xl border border-hairline bg-canvas p-2.5">
                      <div className="text-[11px] text-ink-muted">Study streak</div>
                      <div className="text-[1.2rem] font-semibold text-ink tabular-nums">12d</div>
                      <div className="text-[11px] text-emerald tabular-nums">On pace</div>
                    </div>
                  </div>
                  <div className="h-[105px] w-full min-w-0 overflow-hidden">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={band4SubjectData}>
                        <Tooltip
                          cursor={chartUi.barCursor}
                          content={<ChartTooltip valueSuffix="h" />}
                          wrapperStyle={chartUi.wrapperStyle}
                          isAnimationActive
                          animationDuration={180}
                          animationEasing="ease-out"
                        />
                        <Bar dataKey="video" name="Video" stackId="s" fill="#ea580c" animationDuration={380} animationEasing="ease-out" />
                        <Bar dataKey="reading" name="Reading" stackId="s" fill="#3b82f6" animationDuration={380} animationEasing="ease-out" />
                        <Bar dataKey="practice" name="Practice" stackId="s" fill="#059669" radius={[3, 3, 0, 0]} animationDuration={380} animationEasing="ease-out" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-2.5 sm:border-l sm:border-hairline sm:pl-3">
                  <div className="rounded-lg bg-chat-violet px-3 py-2 text-[11.5px] leading-snug text-white">
                    Which topic had the lowest quiz accuracy this week?
                  </div>
                  <p className="text-[11.5px] leading-snug text-ink-secondary">
                    <strong className="text-ink">Concurrency</strong> averaged 74% on lock-free queues. Reviewing Module 4 closes the gap.
                  </p>
                  <div className="rounded-lg border border-hairline px-2 py-1.5 text-[11px] text-ink-muted">
                    Ask a follow-up question...
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 -mt-5 ml-5 max-w-[330px] rounded-xl border border-hairline bg-elevated p-3.5 font-mono text-[11.5px] leading-relaxed">
              <div className="mb-1.5 text-ink-muted">CourseWorkspace.jsx</div>
              <div className="text-info">&lt;LearningProvider courseId=&#123;id&#125;&gt;</div>
              <div className="pl-3.5 text-info/80">&lt;ModuleProgress /&gt;</div>
              <div className="pl-3.5 text-info/80">&lt;ChatPanel agent=&quot;tutor&quot; /&gt;</div>
              <div className="text-info">&lt;/LearningProvider&gt;</div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 5: Proactive Struggle & Accuracy Drop Detection */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative min-w-0">
            <div className="min-w-0 rounded-xl border border-hairline bg-surface p-4.5">
              <div className="mb-3.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[12.5px] text-ink-secondary">
                  <Sparkles size={13} /> Study Insights
                </span>
                <span className="text-[11.5px] text-ink-muted">Today, 8:00 AM</span>
              </div>

              <div className="mb-2.5 flex flex-wrap items-center gap-2">
                <Badge variant="anomaly" icon={AlertCircle}>
                  Accuracy drop detected
                </Badge>
                <span className="text-xs text-ink-muted">Progress · Quiz Readiness</span>
              </div>

              <div className="mb-1 text-[0.96rem] font-semibold text-ink">
                Quiz accuracy dipped 14% on Distributed Consensus
              </div>
              <p className="mb-3.5 text-[0.82rem] text-ink-secondary">
                Most missed questions concentrated in Raft log replication; prerequisite Java Streams modules remain above 92%.
              </p>

              <div className="h-[130px] w-full min-w-0 overflow-hidden">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dropOffChartData}>
                    <ReferenceArea x1="Sep 26" x2="Oct 4" fill="rgba(220, 38, 38, 0.12)" />
                    <XAxis dataKey="day" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis domain={[0, 100]} hide />
                    <Tooltip
                      cursor={chartUi.lineCursor}
                      content={<ChartTooltip valueSuffix="%" />}
                      wrapperStyle={chartUi.wrapperStyle}
                      isAnimationActive
                      animationDuration={180}
                      animationEasing="ease-out"
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      name="Accuracy"
                      stroke="#dc2626"
                      strokeWidth={2}
                      dot={false}
                      activeDot={chartUi.anomalyActiveDot}
                      animationDuration={380}
                      animationEasing="ease-out"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="relative z-10 -mt-7 -ml-2 max-w-[330px] rounded-xl border border-hairline bg-elevated p-3.5">
              <div className="mb-1.5 font-mono text-[11.5px] text-ink-muted"># study-alerts</div>
              <div className="flex items-start gap-2.5">
                <div className="rounded-md border border-hairline bg-surface p-1.5">
                  <Logo showText={false} variant="accent" className="h-3.5 w-3.5 text-ink" />
                </div>
                <div className="text-xs leading-snug text-ink-secondary">
                  <strong className="text-ink">Review overdue:</strong> Practice lab scheduled to recover Raft consensus mastery.
                </div>
              </div>
            </div>
          </div>

          <BandCopy
            kicker="Proactive learning insights"
            title={
              <>
                Real-time <PixelWord text="mastery" accentIndices={[1, 2]} /> and struggle detection
              </>
            }
            description="Autonomous agents monitor completion velocity and quiz drops, flagging concepts that need spaced repetition before assessments fall behind."
            ctaLabel="Explore Dashboard"
            onCta={() => navigate(token ? "/dashboard" : "/login")}
          />
        </div>
      </section>

      {/* Band 6: Self-Serve Learning Q&A */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:py-24">
        <div className="mb-14 text-center">
          <h2 className="text-[clamp(2rem,4vw,3.1rem)] leading-[1.08] font-medium tracking-[-0.03em] text-ink">
            Answers for <PixelWord text="learners" accentIndices={[2, 3]} />, instructors, and{" "}
            <PixelWord text="agents" accentIndices={[1]} />
          </h2>
        </div>

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <BandCopy
            kicker="Natural-language RAG Q&A"
            title={
              <>
                Self-serve insights you can actually <PixelWord text="trust" accentIndices={[2]} />
              </>
            }
            description="Ask any question in plain English and get structured curriculum recommendations, grounded document citations, and verifiable confidence scoring."
            ctaLabel="Try Knowledge Search"
            onCta={() => navigate(token ? "/knowledge" : "/login")}
          />

          <div className="min-w-0 rounded-xl border border-hairline bg-surface p-4.5">
            <div className="mb-2.5 flex justify-end">
              <div className="rounded-lg bg-chat-blue px-3.5 py-2 text-[12.5px] text-white">
                What was cohort mastery across tracks last quarter?
              </div>
            </div>
            <div className="mb-2 text-[11.5px] text-ink-muted">Analyzed for 18s &gt;</div>
            <p className="mb-3.5 text-[12.5px] text-ink-secondary">
              Backend mastery reached <strong className="text-ink">91% in Q4</strong>, up from 83% in Q3, with AI Systems advancing +9 pts.
            </p>
            <div className="rounded-xl border border-hairline bg-canvas p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11.5px] text-ink-secondary">Mastery by track, last four quarters</span>
                <Badge variant="verified" icon={CheckCircle2}>Verified</Badge>
              </div>
              <div className="h-[130px] w-full min-w-0 overflow-hidden">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cohortBarData}>
                    <XAxis dataKey="quarter" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis domain={[0, 100]} hide />
                    <Tooltip
                      cursor={chartUi.barCursor}
                      content={<ChartTooltip valueSuffix="%" />}
                      wrapperStyle={chartUi.wrapperStyle}
                      isAnimationActive
                      animationDuration={180}
                      animationEasing="ease-out"
                    />
                    <Bar dataKey="backend" name="Backend" fill="#3b82f6" radius={[3, 3, 0, 0]} animationDuration={380} animationEasing="ease-out" />
                    <Bar dataKey="ai" name="AI Systems" fill="#059669" radius={[3, 3, 0, 0]} animationDuration={380} animationEasing="ease-out" />
                    <Bar dataKey="cloud" name="Cloud" fill="#ea580c" radius={[3, 3, 0, 0]} animationDuration={380} animationEasing="ease-out" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Quotes */}
      <section className="mx-auto max-w-7xl px-6 pt-12 pb-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
            <StippleAvatar seed={1} />
            <div>
              <blockquote className="mb-4 font-serif text-[1.35rem] leading-snug tracking-tight text-ink">
                “No fragmented docs, no guesswork — our engineers uploaded our architecture handbooks and started getting cited answers in minutes.”
              </blockquote>
              <div className="text-sm font-semibold text-ink">Priya Sharma</div>
              <div className="text-xs text-ink-secondary">Staff ML Engineer · Platform Engineering</div>
              <Link
                to="/about"
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-ink-secondary no-underline transition-colors hover:text-ink"
              >
                Read story →
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
            <StippleAvatar seed={2} />
            <div>
              <blockquote className="mb-4 font-serif text-[1.35rem] leading-snug tracking-tight text-ink">
                “With multi-provider AI failover and transparent skill-gap roadmaps, onboarding new backend hires dropped from weeks to days.”
              </blockquote>
              <div className="text-sm font-semibold text-ink">Vikram Reddy</div>
              <div className="text-xs text-ink-secondary">Engineering Manager · Cloud Systems</div>
              <Link
                to="/about"
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-ink-secondary no-underline transition-colors hover:text-ink"
              >
                Read story →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Grid ("What Tracepath does.") */}
      <FeatureGrid
        heading={
          <>
            What <PixelWord text="Tracepath" accentIndices={[2, 5]} /> does.
          </>
        }
        subtitle="One platform for questions, structured roadmaps, vector knowledge, and verified skill progress."
        items={PLATFORM_CAPABILITIES}
      />
    </Layout>
  );
}

export default Landing;
