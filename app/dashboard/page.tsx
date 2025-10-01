import {
  getSessionsPerDay,
  getSessionDurations,
  getToolUsage,
  getSessionStats,
  getToolErrorRates,
  getHourlyActivity,
  getDayOfWeekActivity,
  getTopRepos,
  getTopFiles,
  getFileExtensions,
  getRecentSessions,
} from "@/lib/queries";
import { getManagerInsights } from "@/lib/insights";
import SessionsChart from "@/components/SessionsChart";
import ToolUsageChart from "@/components/ToolUsageChart";
import DurationChart from "@/components/DurationChart";
import StatsCard from "@/components/StatsCard";
import ErrorRateChart from "@/components/ErrorRateChart";
import HourlyActivityChart from "@/components/HourlyActivityChart";
import DayOfWeekChart from "@/components/DayOfWeekChart";
import DataTable from "@/components/DataTable";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface PageProps { searchParams: Promise<{ llm?: string }> }

export default async function DashboardPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const enableLLM = (sp?.llm ?? "1") !== "0";

  const sessionsPerDay = getSessionsPerDay();
  const durations = getSessionDurations();
  const toolUsage = getToolUsage();
  const stats = getSessionStats();
  const errorRates = getToolErrorRates();
  const hourlyActivity = getHourlyActivity();
  const dowActivity = getDayOfWeekActivity();
  const topRepos = getTopRepos();
  const topFiles = getTopFiles();
  const fileExtensions = getFileExtensions();
  const recentSessions = getRecentSessions(10);

  const managerInsights = await getManagerInsights({ enableLLM, lastN: 30 });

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
          <div className="mt-4 flex items-center gap-4">
            <Link
              href="/"
              className="text-blue-600 hover:text-blue-800 underline"
            >
              ← Back to Home
            </Link>
            <div className="text-sm text-gray-600">
              LLM analysis: {enableLLM ? (
                <>
                  <span className="font-medium text-green-700">Enabled</span>{" "}
                  <Link href="/dashboard?llm=0" className="underline text-gray-600 hover:text-gray-800">(disable)</Link>
                </>
              ) : (
                <>
                  <span className="font-medium text-gray-700">Disabled</span>{" "}
                  <Link href="/dashboard?llm=1" className="underline text-gray-600 hover:text-gray-800">(enable)</Link>
                </>
              )}
            </div>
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

        {/* Manager Insights (LLM) */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg shadow-sm p-6 border border-blue-200 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">🎯 Manager Insights (last 30 sessions)</h2>
          {managerInsights.status === "disabled" && (
            <p className="text-gray-600 text-sm">LLM analysis disabled. Enable it above to generate insights.</p>
          )}
          {managerInsights.status === "missing_api_key" && (
            <p className="text-red-700 text-sm">Missing OPENROUTER_API_KEY. Set it in your environment to enable insights.</p>
          )}
          {managerInsights.status === "no_data" && (
            <p className="text-gray-600 text-sm">No sessions to analyze yet.</p>
          )}
          {(managerInsights.status === "fresh" || managerInsights.status === "cached") && managerInsights.insights && (
            <>
              {/* Summary - Full Width */}
              {managerInsights.insights.summary && Array.isArray(managerInsights.insights.summary) && managerInsights.insights.summary.length > 0 && (
                <div className="bg-white rounded-lg p-4 mb-4 border border-blue-100">
                  <h3 className="text-base font-semibold text-blue-900 mb-2 flex items-center gap-2">
                    <span>📊</span> Summary
                  </h3>
                  <ul className="space-y-2">
                    {managerInsights.insights.summary.map((item, idx) => (
                      <li key={idx} className="text-sm text-gray-700 leading-relaxed">{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Key Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {[
                  { key: "adoption", icon: "📈", title: "Adoption" },
                  { key: "usage", icon: "🔧", title: "Usage" },
                  { key: "reliability", icon: "✅", title: "Reliability" }
                ].map(({ key, icon, title }) => {
                  const list = (managerInsights.insights?.[key as keyof typeof managerInsights.insights] || []) as string[];
                  if (!Array.isArray(list) || list.length === 0) return null;
                  return (
                    <div key={key} className="bg-white rounded-lg p-4 border border-gray-200">
                      <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center gap-1">
                        <span>{icon}</span> {title}
                      </h3>
                      <ul className="space-y-1.5">
                        {list.map((item, idx) => (
                          <li key={idx} className="text-xs text-gray-600 leading-snug flex items-start gap-1">
                            <span className="text-blue-500 mt-0.5">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              {/* Productivity & Risk */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {[
                  { key: "productivity", icon: "⚡", title: "Productivity", color: "green" },
                  { key: "risk", icon: "⚠️", title: "Risk Signals", color: "red" }
                ].map(({ key, icon, title, color }) => {
                  const list = (managerInsights.insights?.[key as keyof typeof managerInsights.insights] || []) as string[];
                  if (!Array.isArray(list) || list.length === 0) return null;
                  const borderColor = color === "green" ? "border-green-200" : "border-red-200";
                  const bgColor = color === "green" ? "bg-green-50" : "bg-red-50";
                  return (
                    <div key={key} className={`${bgColor} rounded-lg p-4 border ${borderColor}`}>
                      <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center gap-1">
                        <span>{icon}</span> {title}
                      </h3>
                      <ul className="space-y-1.5">
                        {list.map((item, idx) => (
                          <li key={idx} className="text-xs text-gray-700 leading-snug flex items-start gap-1">
                            <span className={color === "green" ? "text-green-600" : "text-red-600"} style={{marginTop: "2px"}}>•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              {/* Recommendations & Outliers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: "recommendations", icon: "💡", title: "Recommendations" },
                  { key: "outliers", icon: "🔍", title: "Outliers" }
                ].map(({ key, icon, title }) => {
                  const list = (managerInsights.insights?.[key as keyof typeof managerInsights.insights] || []) as string[];
                  if (!Array.isArray(list) || list.length === 0) return null;
                  return (
                    <div key={key} className="bg-white rounded-lg p-4 border border-gray-200">
                      <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center gap-1">
                        <span>{icon}</span> {title}
                      </h3>
                      <ul className="space-y-1.5">
                        {list.map((item, idx) => (
                          <li key={idx} className="text-xs text-gray-600 leading-snug flex items-start gap-1">
                            <span className="text-indigo-500 mt-0.5">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </>
          )}
          {managerInsights.status === "error" && (
            <p className="text-red-700 text-sm">Error generating insights: {managerInsights.error}</p>
          )}
          {(managerInsights.status === "fresh" || managerInsights.status === "cached") && (
            <p className="mt-4 text-xs text-gray-500">Source: {managerInsights.status} • Generated: {managerInsights.created_at}</p>
          )}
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

          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Tool Error Rates
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Error rates for tools with 5+ invocations
            </p>
            {errorRates.length > 0 ? (
              <ErrorRateChart data={errorRates} />
            ) : (
              <p className="text-gray-500">No error rate data available</p>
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
                Top File Extensions
              </h2>
              <DataTable
                columns={[
                  { key: "extension", label: "Extension" },
                  { key: "count", label: "Changes" },
                ]}
                data={fileExtensions}
                emptyMessage="No file extension data available"
              />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Most Changed Files
            </h2>
            <DataTable
              columns={[
                { key: "file_path", label: "File Path", render: (val) => {
                  const parts = val.split("/");
                  if (parts.length > 3) {
                    return `.../${parts.slice(-3).join("/")}`;
                  }
                  return val;
                }},
                { key: "count", label: "Changes" },
              ]}
              data={topFiles}
              emptyMessage="No file change data available"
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

