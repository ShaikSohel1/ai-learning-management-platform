import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  TrendingUp,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import FadeIn from "../components/common/FadeIn";
import ChartTooltip, {
  useChartInteraction,
} from "../components/common/ChartTooltip";

const MASTERY_SERIES = {
  "7d": [
    { label: "Mon", mastery: 68, target: 70 },
    { label: "Tue", mastery: 71, target: 72 },
    { label: "Wed", mastery: 73, target: 74 },
    { label: "Thu", mastery: 75, target: 76 },
    { label: "Fri", mastery: 78, target: 78 },
    { label: "Sat", mastery: 81, target: 80 },
    { label: "Sun", mastery: 84, target: 82 },
  ],
  "30d": [
    { label: "Wk 1", mastery: 54, target: 58 },
    { label: "Wk 2", mastery: 63, target: 65 },
    { label: "Wk 3", mastery: 74, target: 73 },
    { label: "Wk 4", mastery: 84, target: 82 },
  ],
  all: [
    { label: "Jul", mastery: 38, target: 42 },
    { label: "Aug", mastery: 49, target: 50 },
    { label: "Sep", mastery: 58, target: 60 },
    { label: "Oct", mastery: 68, target: 68 },
    { label: "Nov", mastery: 77, target: 76 },
    { label: "Dec", mastery: 84, target: 82 },
  ],
};

const STUDY_HOURS_BY_TOPIC = [
  { topic: "Backend", video: 4.5, practice: 6.2, quiz: 2.1 },
  { topic: "AI / RAG", video: 3.2, practice: 5.4, quiz: 1.8 },
  { topic: "Frontend", video: 2.8, practice: 4.1, quiz: 1.4 },
  { topic: "Systems", video: 2.4, practice: 3.6, quiz: 1.6 },
];

const ACCURACY_TREND = [
  { session: "S1", accuracy: 74 },
  { session: "S2", accuracy: 79 },
  { session: "S3", accuracy: 72 },
  { session: "S4", accuracy: 81 },
  { session: "S5", accuracy: 86 },
  { session: "S6", accuracy: 84 },
  { session: "S7", accuracy: 91 },
];

const PROGRESS_LOGS = [
  {
    id: "log-1",
    module: "JWT Auth & RBAC Filters",
    course: "Spring Boot 4.2 APIs",
    status: "Mastered",
    score: "94%",
    delta: "+8%",
    time: "42m",
    date: "Dec 20, 2026",
  },
  {
    id: "log-2",
    module: "Semantic Chunk Boundaries",
    course: "RAG Systems & Retrieval",
    status: "Mastered",
    score: "89%",
    delta: "+5%",
    time: "35m",
    date: "Dec 19, 2026",
  },
  {
    id: "log-3",
    module: "EXPLAIN ANALYZE Plans",
    course: "PostgreSQL Performance",
    status: "Needs Review",
    score: "67%",
    delta: "-6%",
    time: "28m",
    date: "Dec 18, 2026",
  },
  {
    id: "log-4",
    module: "Semantic Theme Tokens",
    course: "React & Tailwind Systems",
    status: "Mastered",
    score: "96%",
    delta: "+4%",
    time: "31m",
    date: "Dec 17, 2026",
  },
  {
    id: "log-5",
    module: "Circuit Breakers & Retries",
    course: "Distributed Systems",
    status: "In Progress",
    score: "78%",
    delta: "+3%",
    time: "49m",
    date: "Dec 16, 2026",
  },
];

const STATUS_BADGE = {
  Mastered: "verified",
  "In Progress": "orange",
  "Needs Review": "anomaly",
};

const RANGE_OPTIONS = [
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "all", label: "All time" },
];

export function AnalyticsPage() {
  const [range, setRange] = useState("7d");
  const { isLight, barCursor, lineCursor, areaActiveDot, wrapperStyle } =
    useChartInteraction();

  const masteryData = useMemo(() => MASTERY_SERIES[range] || MASTERY_SERIES["7d"], [range]);
  const gridStroke = isLight ? "rgba(9,9,11,0.08)" : "rgba(255,255,255,0.07)";
  const tickFill = isLight ? "#71717a" : "#71717a";

  const kpis = [
    {
      label: "Overall Mastery",
      value: "84%",
      delta: "+6.4%",
      icon: TrendingUp,
      variant: "verified",
    },
    {
      label: "Study Time (30d)",
      value: "39.1h",
      delta: "+4.2h",
      icon: Clock,
      variant: "verified",
    },
    {
      label: "Quiz Accuracy",
      value: "87%",
      delta: "+3.1%",
      icon: CheckCircle2,
      variant: "verified",
    },
    {
      label: "Active Streak",
      value: "18d",
      delta: "On pace",
      icon: Award,
      variant: "orange",
    },
  ];

  return (
    <div className="min-w-0">
      <PageHeader
        variant="hero"
        eyebrow="Learning Analytics"
        title="Measure mastery, not just watch time."
        description="Track completion velocity, quiz accuracy, and topic-level progress logs in one crisp dashboard built for engineers and learning teams."
        actions={
          <>
            <Link to="/get-started" className="no-underline">
              <Button variant="primary" size="md">
                Track your progress
                <ArrowRight size={15} />
              </Button>
            </Link>
            <Link to="/courses" className="no-underline">
              <Button variant="secondary" size="md">
                Explore courses
              </Button>
            </Link>
          </>
        }
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        {/* KPI Row */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <FadeIn key={kpi.label} delay={idx * 45}>
                <Card className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-ink-muted">
                      {kpi.label}
                    </span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-elevated text-ink-secondary">
                      <Icon size={15} />
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <span className="font-mono text-2xl font-semibold tracking-tight text-ink tabular-nums">
                      {kpi.value}
                    </span>
                    <Badge variant={kpi.variant}>{kpi.delta}</Badge>
                  </div>
                </Card>
              </FadeIn>
            );
          })}
        </div>

        {/* Main Charts Row */}
        <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <FadeIn>
            <Card className="min-w-0 p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  Mastery Velocity
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Actual mastery % vs. target pacing benchmark
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-hairline bg-canvas p-1">
                {RANGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRange(opt.id)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      range === opt.id
                        ? "bg-elevated text-ink"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-64 w-full min-w-0 overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={masteryData}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="analyticsMasteryFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ea580c" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#ea580c" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: tickFill, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: tickFill, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={lineCursor}
                    wrapperStyle={wrapperStyle}
                    content={<ChartTooltip valueSuffix="%" />}
                  />
                  <Area
                    type="monotone"
                    dataKey="mastery"
                    name="Mastery"
                    stroke="#ea580c"
                    strokeWidth={2}
                    fill="url(#analyticsMasteryFill)"
                    activeDot={areaActiveDot}
                    animationDuration={350}
                  />
                  <Line
                    type="monotone"
                    dataKey="target"
                    name="Target"
                    stroke={isLight ? "#71717a" : "#52525b"}
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={false}
                    animationDuration={350}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            </Card>
          </FadeIn>

          <FadeIn delay={55}>
            <Card className="min-w-0 p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  Study Time by Subject
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Hours split across video, practice, and quizzes
                </p>
              </div>
              <Badge variant="verified">Synced</Badge>
            </div>

            <div className="h-64 w-full min-w-0 overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={STUDY_HOURS_BY_TOPIC}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="topic"
                    tick={{ fill: tickFill, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: tickFill, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={barCursor}
                    wrapperStyle={wrapperStyle}
                    content={<ChartTooltip valueSuffix="h" />}
                  />
                  <Bar
                    dataKey="video"
                    name="Video"
                    stackId="a"
                    fill="#3b82f6"
                    radius={[0, 0, 0, 0]}
                    animationDuration={350}
                  />
                  <Bar
                    dataKey="practice"
                    name="Practice"
                    stackId="a"
                    fill="#f97316"
                    radius={[0, 0, 0, 0]}
                    animationDuration={350}
                  />
                  <Bar
                    dataKey="quiz"
                    name="Quizzes"
                    stackId="a"
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                    animationDuration={350}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            </Card>
          </FadeIn>
        </div>

        {/* Lower Split: Accuracy Trend + Progress Logs */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[340px_1fr]">
          <FadeIn>
            <Card className="min-w-0 p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  Quiz Accuracy Trend
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Recent 7 review checkpoints
                </p>
              </div>
              <Activity size={15} className="text-accent" />
            </div>

            <div className="h-56 w-full min-w-0 overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={ACCURACY_TREND}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="session"
                    tick={{ fill: tickFill, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[50, 100]}
                    tick={{ fill: tickFill, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={lineCursor}
                    wrapperStyle={wrapperStyle}
                    content={<ChartTooltip valueSuffix="%" />}
                  />
                  <Line
                    type="monotone"
                    dataKey="accuracy"
                    name="Accuracy"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "#10b981" }}
                    activeDot={{ r: 5, fill: "#10b981" }}
                    animationDuration={350}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            </Card>
          </FadeIn>

          <FadeIn delay={55}>
            <Card className="min-w-0 p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  Recent Progress Logs
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Latest module checkpoints and accuracy deltas
                </p>
              </div>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent-label no-underline hover:opacity-80"
              >
                Open workspace
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[580px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-hairline font-mono text-[10.5px] tracking-wide text-ink-muted uppercase">
                    <th className="py-2.5 pr-4 font-medium">Module</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 pr-4 font-medium">Score</th>
                    <th className="py-2.5 pr-4 font-medium">Delta</th>
                    <th className="py-2.5 pr-4 font-medium">Time</th>
                    <th className="py-2.5 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {PROGRESS_LOGS.map((row) => (
                    <tr
                      key={row.id}
                      className="transition-colors hover:bg-elevated/50"
                    >
                      <td className="py-3 pr-4">
                        <div className="font-medium text-ink">{row.module}</div>
                        <div className="text-[11px] text-ink-muted">
                          {row.course}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant={STATUS_BADGE[row.status] || "outline"}>
                          {row.status}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 font-mono text-ink tabular-nums">
                        {row.score}
                      </td>
                      <td
                        className={`py-3 pr-4 font-mono tabular-nums ${
                          row.delta.startsWith("+")
                            ? "text-emerald"
                            : "text-danger"
                        }`}
                      >
                        {row.delta}
                      </td>
                      <td className="py-3 pr-4 font-mono text-ink-secondary tabular-nums">
                        {row.time}
                      </td>
                      <td className="py-3 font-mono text-ink-muted tabular-nums">
                        {row.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </Card>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}

export default AnalyticsPage;
