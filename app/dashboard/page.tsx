import {
  getSessionsPerDay,
  getSessionDurations,
  getToolUsage,
  getSessionStats,
} from "@/lib/queries";
import SessionsChart from "@/components/SessionsChart";
import ToolUsageChart from "@/components/ToolUsageChart";
import DurationChart from "@/components/DurationChart";
import StatsCard from "@/components/StatsCard";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const sessionsPerDay = getSessionsPerDay();
  const durations = getSessionDurations();
  const toolUsage = getToolUsage();
  const stats = getSessionStats();

  const avgDurationMinutes = Math.round((stats.avg_session_duration || 0) / 60);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            Augment Analytics Dashboard
          </h1>
          <p className="mt-2 text-gray-600">
            Insights from your Augment coding sessions
          </p>
          <div className="mt-4">
            <Link
              href="/"
              className="text-blue-600 hover:text-blue-800 underline"
            >
              ← Back to Home
            </Link>
          </div>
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
              Session Durations
            </h2>
            {durations.length > 0 ? (
              <DurationChart data={durations} />
            ) : (
              <p className="text-gray-500">No duration data available</p>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Top Tools Used
            </h2>
            {toolUsage.length > 0 ? (
              <ToolUsageChart data={toolUsage} />
            ) : (
              <p className="text-gray-500">No tool usage data available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

