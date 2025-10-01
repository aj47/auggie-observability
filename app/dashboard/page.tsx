import {
  getSessionsPerDay,
  getTopCLICommands,
  getSessionStats,
  getHourlyActivity,
  getDayOfWeekActivity,
  getTopRepos,
  getRecentSessions,
} from "@/lib/queries";
import { getManagerInsights } from "@/lib/insights";
import SessionsChart from "@/components/SessionsChart";
import CLICommandsChart from "@/components/CLICommandsChart";
import StatsCard from "@/components/StatsCard";
import HourlyActivityChart from "@/components/HourlyActivityChart";
import DayOfWeekChart from "@/components/DayOfWeekChart";
import DataTable from "@/components/DataTable";
import DashboardControls from "@/components/DashboardControls";
import AIInsightsSection from "@/components/AIInsightsSection";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface PageProps { searchParams: Promise<{ llm?: string }> }

export default async function DashboardPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const enableLLM = (sp?.llm ?? "1") !== "0";
  const sessionCount = parseInt(sp?.sessions ?? "30", 10);
  const validSessionCount = [30, 50, 100, 0].includes(sessionCount) ? sessionCount : 30;

  const sessionsPerDay = getSessionsPerDay();
  const cliCommands = getTopCLICommands(20);
  const stats = getSessionStats();
  const hourlyActivity = getHourlyActivity();
  const dowActivity = getDayOfWeekActivity();
  const topRepos = getTopRepos();
  const recentSessions = getRecentSessions(10);

  const managerInsights = await getManagerInsights({ enableLLM, lastN: validSessionCount });

  const avgDurationMinutes = Math.round((stats.avg_session_duration || 0) / 60);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            🤖 Auggie Observability
          </h1>
          <p className="mt-2 text-gray-600">
            AI coding agent insights and analytics
          </p>
          <DashboardControls enableLLM={enableLLM} sessionCount={validSessionCount} />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Sessions"
            value={stats.total_sessions}
            subtitle="All recorded sessions"
          />
          <StatsCard
            title="Total Exchanges"
            value={stats.total_exchanges}
            subtitle="Assistant interactions"
          />
          <StatsCard
            title="Tool Invocations"
            value={stats.total_tools}
            subtitle="Tools used"
          />
          <StatsCard
            title="Avg Session Duration"
            value={`${avgDurationMinutes}m`}
            subtitle="Average time per session"
          />
        </div>

        {/* Manager Insights (LLM) */}
        <AIInsightsSection
          initialInsights={managerInsights}
          sessionCount={validSessionCount}
          enableLLM={enableLLM}
        />

        {/* Charts */}
        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Sessions Per Day (Last 30 Days)
            </h2>
            {sessionsPerDay.length > 0 ? (
              <SessionsChart data={sessionsPerDay} />
            ) : (
              <p className="text-gray-500">No session data available</p>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Top CLI Commands
            </h2>
            {cliCommands.length > 0 ? (
              <CLICommandsChart data={cliCommands} />
            ) : (
              <p className="text-gray-500">No CLI command data available</p>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Activity by Hour
              </h2>
              {hourlyActivity.length > 0 ? (
                <HourlyActivityChart data={hourlyActivity} />
              ) : (
                <p className="text-gray-500">No hourly data available</p>
              )}
            </div>

            <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Activity by Day of Week
              </h2>
              {dowActivity.length > 0 ? (
                <DayOfWeekChart data={dowActivity} />
              ) : (
                <p className="text-gray-500">No day-of-week data available</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Top Repositories
            </h2>
            <DataTable
              columns={[
                { key: "repo_root", label: "Repository", render: (val) => {
                  const parts = val.split("/");
                  return parts[parts.length - 1] || val;
                }},
                { key: "sessions", label: "Sessions" },
                { key: "exchanges", label: "Exchanges" },
              ]}
              data={topRepos}
              emptyMessage="No repository data available"
            />
          </div>

          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Recent Sessions
            </h2>
            <DataTable
              columns={[
                { key: "session_id", label: "Session ID", render: (val) => (
                  <Link href={`/dashboard/session/${val}`} className="text-blue-600 hover:text-blue-800 underline">
                    {val.substring(0, 8)}...
                  </Link>
                )},
                { key: "created_at", label: "Created", render: (val) => {
                  if (!val) return "N/A";
                  return new Date(val).toLocaleString();
                }},
                { key: "exchange_count", label: "Exchanges" },
              ]}
              data={recentSessions}
              emptyMessage="No recent sessions"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

