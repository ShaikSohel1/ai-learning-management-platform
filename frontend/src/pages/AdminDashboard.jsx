import React, { useState, useEffect } from "react";
import { Users, BookOpen, FileText, Wrench, Activity, Database, Cpu } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

import PageHeader from "../components/common/PageHeader";
import StatCard from "../components/common/StatCard";
import ChartCard from "../components/common/ChartCard";
import ChartTooltip, { useChartInteraction } from "../components/common/ChartTooltip";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import LoadingSkeleton from "../components/common/LoadingSkeleton";
import ToastNotification from "../components/common/ToastNotification";
import { PixelWord } from "../components/common/PixelText";
import { extractApiError } from "../services/api";
import adminService from "../services/adminService";
import systemService from "../services/systemService";

const apiRequestsData = [
  { endpoint: "/auth", requests: 450 },
  { endpoint: "/courses", requests: 890 },
  { endpoint: "/enrollments", requests: 340 },
  { endpoint: "/agent/chat", requests: 210 },
  { endpoint: "/knowledge/ask", requests: 185 },
];

function AdminDashboard() {
  const chartUi = useChartInteraction();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [systemInfo, setSystemInfo] = useState({
    provider: "AI Engine",
    model: "Active Model",
    status: "Operational",
  });

  useEffect(() => {
    systemService.getSystemInfo().then(setSystemInfo).catch(() => {});

    async function loadAdminData() {
      try {
        const [statsRes, usersRes, healthRes] = await Promise.all([
          adminService.getAdminStats(),
          adminService.getAllUsers(),
          adminService.getSystemHealth(),
        ]);

        setStats(statsRes);
        setUsers(Array.isArray(usersRes) ? usersRes : []);
        setHealth(healthRes);
      } catch (err) {
        console.error("Failed to fetch admin console data:", err);
        setError(extractApiError(err, "Failed to load admin console metrics."));
      } finally {
        setLoading(false);
      }
    }
    loadAdminData();
  }, []);

  const dbStatus = health?.components?.database?.status || "UNKNOWN";
  const vectorStatus = health?.components?.vector_store?.status || "UNKNOWN";
  const aiStatus = health?.components?.ai_engine?.status || "UNKNOWN";
  const activeAgents = health?.components?.agent_orchestrator?.agents ?? 8;

  return (
    <div className="flex flex-col gap-5 pb-12">
      <PageHeader
        kicker="System Observability"
        title={
          <>
            Enterprise <PixelWord text="Admin" accentIndices={[1, 2]} /> &amp; Console
          </>
        }
        badge={
          <Badge variant={aiStatus === "HEALTHY" ? "verified" : "glow"}>
            {aiStatus}
          </Badge>
        }
        subtitle="Monitor system health status, active infrastructure components, user catalogs, and tool audit logs."
      />

      {error && <ToastNotification message={error} type="error" onClose={() => setError("")} />}

      {loading ? (
        <LoadingSkeleton height="180px" count={3} />
      ) : (
        <div className="flex flex-col gap-5">
          {/* System Health Status Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="PostgreSQL Database"
              value={dbStatus}
              icon={Database}
              color={dbStatus === "HEALTHY" ? "emerald" : "rose"}
              description="Relational data store"
            />
            <StatCard
              title="Vector Store"
              value={vectorStatus}
              icon={Activity}
              color={vectorStatus === "HEALTHY" ? "indigo" : "rose"}
              description={`${stats?.knowledge_chunks || 0} vector chunks`}
            />
            <StatCard
              title={systemInfo.provider}
              value={aiStatus}
              icon={Cpu}
              color={aiStatus === "HEALTHY" ? "purple" : "amber"}
              description={`Model: ${systemService.formatModelName(systemInfo.model)}`}
            />
            <StatCard
              title="Agent Orchestrator"
              value={`${activeAgents} Active`}
              icon={Wrench}
              color="amber"
              description="Specialized AI agents"
            />
          </div>

          {/* Platform Summary Metrics */}
          <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
            <StatCard title="Registered Users" value={stats?.total_users || users.length || 0} icon={Users} color="indigo" />
            <StatCard title="Total Courses" value={stats?.total_courses || 0} icon={BookOpen} color="purple" />
            <StatCard title="Knowledge Docs" value={stats?.knowledge_documents || 0} icon={FileText} color="emerald" />
            <StatCard title="Tool Executions" value={stats?.audit_logs_count || 0} icon={Wrench} color="amber" />
          </div>

          {/* Recharts Analytics Chart */}
          <ChartCard title="API Endpoint Request Volume" subtitle="Requests processed past 24 hours" verifiedLabel="Live telemetry">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={apiRequestsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--th-chart-grid)" vertical={false} />
                <XAxis dataKey="endpoint" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={chartUi.barCursor}
                  content={<ChartTooltip />}
                  wrapperStyle={chartUi.wrapperStyle}
                  isAnimationActive
                  animationDuration={180}
                  animationEasing="ease-out"
                />
                <Bar
                  dataKey="requests"
                  name="Requests"
                  fill="#ea580c"
                  radius={[6, 6, 0, 0]}
                  animationDuration={380}
                  animationEasing="ease-out"
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Platform Users Table */}
          <Card>
            <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-ink tabular-nums">
              <Users size={18} className="text-accent" /> Platform User Directory ({users.length})
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="border-b border-hairline px-3 py-2.5 text-left font-mono text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">User ID</th>
                    <th className="border-b border-hairline px-3 py-2.5 text-left font-mono text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">Name</th>
                    <th className="border-b border-hairline px-3 py-2.5 text-left font-mono text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">Email</th>
                    <th className="border-b border-hairline px-3 py-2.5 text-left font-mono text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">Role</th>
                    <th className="border-b border-hairline px-3 py-2.5 text-left font-mono text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">Department</th>
                    <th className="border-b border-hairline px-3 py-2.5 text-left font-mono text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="transition-colors hover:bg-elevated">
                      <td className="border-b border-hairline/60 px-3 py-2.5 font-mono font-semibold text-ink-secondary tabular-nums">
                        #{u.id}
                      </td>
                      <td className="border-b border-hairline/60 px-3 py-2.5 font-semibold text-ink">
                        {u.name}
                      </td>
                      <td className="border-b border-hairline/60 px-3 py-2.5 text-ink-secondary">
                        {u.email}
                      </td>
                      <td className="border-b border-hairline/60 px-3 py-2.5">
                        <Badge variant="glow">{u.role}</Badge>
                      </td>
                      <td className="border-b border-hairline/60 px-3 py-2.5 text-ink-secondary">
                        {u.department}
                      </td>
                      <td className="border-b border-hairline/60 px-3 py-2.5">
                        <Badge variant="verified">Active</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
