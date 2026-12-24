import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Award,
  ShieldCheck,
  Flame,
  TrendingUp,
  Zap,
  PlayCircle,
  Sparkles,
  ArrowRight,
  Compass,
  FileCheck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import PageHeader from "../components/common/PageHeader";
import MetricCard from "../components/common/MetricCard";
import ChartCard from "../components/common/ChartCard";
import SectionHeader from "../components/common/SectionHeader";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";
import ProgressRing from "../components/common/ProgressRing";
import LoadingSkeleton from "../components/common/LoadingSkeleton";
import EmptyState from "../components/common/EmptyState";
import ChatPanel from "../components/common/ChatPanel";
import ChartTooltip, { useChartInteraction } from "../components/common/ChartTooltip";
import DotMatrixBackdrop from "../components/DotMatrixBackdrop";
import { PixelWord } from "../components/common/PixelText";
import useAuth from "../hooks/useAuth";
import { extractApiError } from "../services/api";
import {
  DEMO_COMPLETION_RATE,
  DEMO_ENROLLMENTS,
  DEMO_MASTERY_SERIES,
  isDemoUser,
} from "../data/demoWorkspaceData";
import enrollmentService from "../services/enrollmentService";
import agentService from "../services/agentService";
import systemService from "../services/systemService";

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const chartUi = useChartInteraction();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("30d");
  const [systemInfo, setSystemInfo] = useState({
    provider: "AI Engine",
    model: "Active Model",
    status: "Operational",
  });

  const [tutorInput, setTutorInput] = useState("");
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorMessages, setTutorMessages] = useState([
    {
      sender: "ai",
      thoughtLabel: "Workspace synced",
      traceDetails: "Connected to EnrollmentService & Multi-Agent Orchestrator.",
      text: "Ask me to prioritize your next module, identify skill gaps, or generate a study schedule.",
      chips: ["Mastery Score · live tracking"],
    },
  ]);

  useEffect(() => {
    systemService.getSystemInfo().then(setSystemInfo).catch(() => {});
  }, []);

  const isDemoSession = isDemoUser(user);

  useEffect(() => {
    async function fetchDashboardStats() {
      try {
        const data = await enrollmentService.getMyEnrollments();
        const list = Array.isArray(data) ? data : [];
        setEnrollments(list.length === 0 && isDemoSession ? DEMO_ENROLLMENTS : list);
      } catch (err) {
        if (isDemoSession) {
          setEnrollments(DEMO_ENROLLMENTS);
        } else {
          console.error("Error loading dashboard enrollments:", err);
        }
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardStats();
  }, [isDemoSession]);

  const handleTutorSend = async (text) => {
    const userMsg = { sender: "user", text };
    setTutorMessages((prev) => [...prev, userMsg]);
    setTutorInput("");
    setTutorLoading(true);

    try {
      const start = performance.now();
      const res = await agentService.sendAgentChat({ message: text });
      const elapsedSec = Math.max(1, Math.round((performance.now() - start) / 1000));
      setTutorMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          thoughtLabel: `Thought for ${elapsedSec}s`,
          traceDetails: `Agent: ${res?.active_agent || "AI Tutor"} · Confidence: ${res?.overall_confidence || 90}%`,
          text: res?.final_summary || "Completed analysis.",
          chips: res?.recommended_action?.course_title
            ? [`Recommended · ${res.recommended_action.course_title}`]
            : [],
        },
      ]);
    } catch (err) {
      setTutorMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: `⚠️ ${extractApiError(err, "Unable to reach AI Tutor right now.")}`,
        },
      ]);
    } finally {
      setTutorLoading(false);
    }
  };

  const totalEnrolled = enrollments.length;
  const inProgress = enrollments.filter((e) => e.status === "IN_PROGRESS").length;
  const completed = enrollments.filter((e) => e.status === "COMPLETED").length;
  const certificatesCount = enrollments.filter((e) => e.certificate_generated).length;
  const avgProgress =
    totalEnrolled > 0
      ? Math.round(
          enrollments.reduce((acc, e) => acc + (e.progress_percentage || 0), 0) / totalEnrolled
        )
      : 0;
  const completionRate =
    isDemoSession && enrollments === DEMO_ENROLLMENTS
      ? DEMO_COMPLETION_RATE
      : totalEnrolled > 0
        ? Math.round((completed / totalEnrolled) * 100)
        : 0;

  const activeEnrollments = enrollments.filter((e) => e.status !== "COMPLETED");

  const progressChartData = useMemo(() => {
    if (isDemoSession && enrollments === DEMO_ENROLLMENTS) {
      return DEMO_MASTERY_SERIES[range] || DEMO_MASTERY_SERIES["30d"];
    }
    return enrollments.length > 0
      ? enrollments.slice(0, 7).map((e, idx) => ({
          name: (e.course?.title || `Course ${idx + 1}`).slice(0, 12),
          progress: Math.max(0, Math.min(100, e.progress_percentage || 0)),
        }))
      : [{ name: "No data", progress: 0 }];
  }, [enrollments, isDemoSession, range]);

  const categoryBreakdownData = useMemo(() => {
    const map = {};
    enrollments.forEach((e) => {
      const cat = e.course?.category || "General";
      if (!map[cat]) map[cat] = { category: cat, completed: 0, active: 0, notStarted: 0 };
      if (e.status === "COMPLETED") map[cat].completed += 1;
      else if (e.status === "IN_PROGRESS") map[cat].active += 1;
      else map[cat].notStarted += 1;
    });
    return Object.values(map);
  }, [enrollments]);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        kicker="Learning Overview"
        title={
          <>
            Welcome back, <PixelWord text={user?.name || "Learner"} accentIndices={[]} />
          </>
        }
        badge={
          <Badge variant="verified" icon={CheckCircle2}>
            Session Verified
          </Badge>
        }
        subtitle={`${user?.designation || "Enterprise Learner"} (${user?.department || "Engineering"})`}
        actions={
          <>
            <Button variant="secondary" size="sm" icon={Compass} onClick={() => navigate("/workspace/courses")}>
              Courses
            </Button>
            <Button variant="secondary" size="sm" icon={PlayCircle} onClick={() => navigate("/my-learning")}>
              My Learning
            </Button>
            <Button variant="secondary" size="sm" icon={FileCheck} onClick={() => navigate("/knowledge")}>
              Knowledge Base
            </Button>
            <Button icon={Sparkles} variant="primary" size="sm" onClick={() => navigate("/ai")}>
              Ask AI Tutor
            </Button>
          </>
        }
      />

      {/* Mastery Telemetry Banner */}
      <div className="relative isolate flex flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-hairline bg-surface px-6 py-5 lg:flex-row lg:items-center">
        <DotMatrixBackdrop variant="horizon" className="opacity-25 dark:opacity-55" />

        <div className="relative z-10 flex flex-wrap gap-8">
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[11px] font-medium text-ink-muted">Active Role</span>
            <strong className="text-sm text-ink tabular-nums">{user?.role || "User"}</strong>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[11px] font-medium text-ink-muted">Average Mastery</span>
            <strong className="text-sm text-emerald tabular-nums">
              {avgProgress}% across {totalEnrolled} courses
            </strong>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[11px] font-medium text-ink-muted">Completion Rate</span>
            <strong className="text-sm text-accent-label tabular-nums">
              {completionRate}% completed
            </strong>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-4">
          <ProgressRing progress={avgProgress} size={72} strokeWidth={6} label="Mastery" />
        </div>
      </div>

      {/* 6 KPI Metric Cards */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-6">
        <MetricCard title="Enrolled" value={totalEnrolled} icon={BookOpen} color="blue" description="Total courses" />
        <MetricCard title="In Progress" value={inProgress} icon={Zap} color="orange" description="Active modules" />
        <MetricCard title="Completed" value={completed} icon={Award} color="emerald" description="100% finished" />
        <MetricCard title="Certificates" value={certificatesCount} icon={ShieldCheck} color="emerald" description="Issued credentials" />
        <MetricCard title="Avg Mastery" value={`${avgProgress}%`} icon={TrendingUp} color="orange" description="Across enrollments" />
        <MetricCard
          title="Completion"
          value={`${completionRate}%`}
          icon={Flame}
          color={completionRate >= 50 ? "emerald" : "amber"}
          description={completionRate >= 50 ? "On pace" : "Needs focus"}
        />
      </div>

      {/* Split Workspace: Left Analytics & Courses Table | Right AI Tutor */}
      {loading ? (
        <LoadingSkeleton height="240px" count={2} />
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,1fr)]">
          <div className="flex min-w-0 flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <ChartCard
                title="Course Mastery Progress"
                subtitle="Completion percentage by enrolled course"
                action={
                  <div
                    className="inline-flex rounded-lg border border-hairline bg-elevated p-0.5"
                    role="group"
                    aria-label="Time range"
                  >
                    {["7d", "30d", "all"].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setRange(opt)}
                        className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                          range === opt
                            ? "bg-surface text-ink"
                            : "bg-transparent text-ink-muted hover:text-ink"
                        }`}
                      >
                        {opt === "all" ? "All" : opt}
                      </button>
                    ))}
                  </div>
                }
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={progressChartData}>
                    <defs>
                      <linearGradient id="dashOrangeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ea580c" stopOpacity={0.32} />
                        <stop offset="100%" stopColor="#ea580c" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--th-chart-grid)" />
                    <XAxis dataKey="name" stroke="#71717a" fontSize={11} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#71717a" fontSize={11} tickLine={false} />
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
                      dataKey="progress"
                      name="Mastery"
                      stroke="#ea580c"
                      strokeWidth={2}
                      fill="url(#dashOrangeGrad)"
                      activeDot={chartUi.areaActiveDot}
                      animationDuration={380}
                      animationEasing="ease-out"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard
                title="Enrollments by Subject"
                subtitle="Completed, active, and queued modules"
                verifiedLabel="Synced"
              >
                {categoryBreakdownData.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-ink-muted">
                    Enroll in a course to see subject breakdown.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryBreakdownData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--th-chart-grid)" />
                      <XAxis dataKey="category" stroke="#71717a" fontSize={11} tickLine={false} />
                      <YAxis allowDecimals={false} stroke="#71717a" fontSize={11} tickLine={false} />
                      <Tooltip
                        cursor={chartUi.barCursor}
                        content={<ChartTooltip />}
                        wrapperStyle={chartUi.wrapperStyle}
                        isAnimationActive
                        animationDuration={180}
                        animationEasing="ease-out"
                      />
                      <Bar dataKey="completed" name="Completed" stackId="a" fill="#059669" animationDuration={380} animationEasing="ease-out" />
                      <Bar dataKey="active" name="In Progress" stackId="a" fill="#ea580c" animationDuration={380} animationEasing="ease-out" />
                      <Bar dataKey="notStarted" name="Not Started" stackId="a" fill="#3b82f6" radius={[4, 4, 0, 0]} animationDuration={380} animationEasing="ease-out" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>
            </div>

            {/* Active Courses Table */}
            <Card>
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-ink">Active Courses</h3>
                  <p className="text-xs text-ink-muted">
                    Live enrollment status &amp; mastery tracking
                  </p>
                </div>
                <Badge
                  variant={inProgress > 0 && avgProgress < 40 ? "anomaly" : "verified"}
                  icon={inProgress > 0 && avgProgress < 40 ? AlertCircle : CheckCircle2}
                >
                  {inProgress > 0 && avgProgress < 40 ? "Review recommended" : "On track"}
                </Badge>
              </div>

              {enrollments.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="No enrollments yet"
                  description="Browse the enterprise course catalog to enroll in your first module."
                  actionLabel="Browse Courses"
                  onAction={() => navigate("/workspace/courses")}
                />
              ) : (
                <div className="w-full overflow-x-auto">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr>
                        <th className="border-b border-hairline px-3 py-2.5 text-left font-mono text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">#</th>
                        <th className="border-b border-hairline px-3 py-2.5 text-left font-mono text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">Course</th>
                        <th className="border-b border-hairline px-3 py-2.5 text-left font-mono text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">Category</th>
                        <th className="border-b border-hairline px-3 py-2.5 text-left font-mono text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">Status</th>
                        <th className="border-b border-hairline px-3 py-2.5 text-left font-mono text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">Progress</th>
                      </tr>
                    </thead>
                    <tbody>
                      {enrollments.slice(0, 6).map((item, idx) => (
                        <tr
                          key={item.id}
                          onClick={() => navigate("/my-learning")}
                          className="cursor-pointer transition-colors hover:bg-elevated"
                        >
                          <td className="border-b border-hairline/60 px-3 py-2.5 text-ink-muted tabular-nums">
                            {idx + 1}
                          </td>
                          <td className="border-b border-hairline/60 px-3 py-2.5 font-medium text-ink">
                            {item.course?.title || "Course"}
                          </td>
                          <td className="border-b border-hairline/60 px-3 py-2.5 text-ink-secondary">
                            {item.course?.category || "General"}
                          </td>
                          <td className="border-b border-hairline/60 px-3 py-2.5">
                            <Badge variant={item.status === "COMPLETED" ? "verified" : "glow"}>
                              {item.status}
                            </Badge>
                          </td>
                          <td className="border-b border-hairline/60 px-3 py-2.5 font-mono font-semibold text-ink tabular-nums">
                            {item.progress_percentage || 0}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>

          {/* Right Rail: AI Tutor ChatPanel */}
          <ChatPanel
            title="AI Tutor"
            subtitle="Online"
            messages={tutorMessages}
            inputValue={tutorInput}
            onInputChange={setTutorInput}
            onSend={handleTutorSend}
            loading={tutorLoading}
            suggestions={["Recommend my next course", "Check my learning progress"]}
            placeholder="Ask AI Tutor about your learning..."
            className="min-h-[480px] max-h-[680px]"
          />
        </div>
      )}

      {/* Continue Learning Grid */}
      {!loading && activeEnrollments.length > 0 && (
        <div>
          <SectionHeader
            title="Continue Learning"
            subtitle="Resume active modules where you left off"
            action={
              <Button variant="ghost" size="sm" onClick={() => navigate("/my-learning")}>
                View All <ArrowRight size={14} />
              </Button>
            }
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {activeEnrollments.slice(0, 3).map((item) => {
              const course = item.course || {};
              const progress = Math.max(0, Math.min(100, item.progress_percentage || 0));

              return (
                <Card key={item.id} hoverEffect className="flex flex-col justify-between">
                  <div>
                    <div className="mb-2.5 flex items-start justify-between gap-2">
                      <h4 className="text-base font-semibold tracking-tight text-ink">
                        {course.title || "Course"}
                      </h4>
                      <Badge variant="outline">{course.category || "General"}</Badge>
                    </div>
                    <p className="mb-4 text-sm text-ink-secondary">{course.description}</p>
                  </div>

                  <div className="mt-auto">
                    <div className="mb-1.5 flex justify-between text-xs text-ink-secondary tabular-nums">
                      <span>Progress</span>
                      <span className="font-semibold text-ink">{progress}%</span>
                    </div>

                    <div className="mb-3.5 h-1.5 overflow-hidden rounded-full border border-hairline bg-elevated">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      icon={PlayCircle}
                      className="w-full"
                      onClick={() => navigate("/my-learning")}
                    >
                      Resume Module
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
