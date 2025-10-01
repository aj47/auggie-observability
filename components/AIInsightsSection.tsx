"use client";

import { useEffect, useState } from "react";

interface AIInsightsSectionProps {
  initialInsights: any;
  sessionCount: number;
  enableLLM: boolean;
}

export default function AIInsightsSection({ initialInsights, sessionCount, enableLLM }: AIInsightsSectionProps) {
  const [insights, setInsights] = useState(initialInsights);
  const [isLoading, setIsLoading] = useState(false);
  const [prevSessionCount, setPrevSessionCount] = useState(sessionCount);

  useEffect(() => {
    // Detect when session count changes
    if (sessionCount !== prevSessionCount && enableLLM) {
      setIsLoading(true);
      setPrevSessionCount(sessionCount);
      
      // The page will reload with new data, so we just show loading state
      // The actual data fetch happens server-side
    }
  }, [sessionCount, prevSessionCount, enableLLM]);

  useEffect(() => {
    // Update insights when they change (after page reload)
    setInsights(initialInsights);
    setIsLoading(false);
  }, [initialInsights]);

  const validSessionCount = sessionCount === 0 ? "all sessions" : `last ${sessionCount} sessions`;

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg shadow-sm p-6 border border-blue-200 mb-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        🎯 AI-Powered Insights ({validSessionCount})
      </h2>

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600 text-sm">Analyzing sessions...</p>
        </div>
      )}

      {!isLoading && insights.status === "disabled" && (
        <p className="text-gray-600 text-sm">LLM analysis disabled. Enable it above to generate insights.</p>
      )}
      
      {!isLoading && insights.status === "missing_api_key" && (
        <p className="text-red-700 text-sm">Missing OPENROUTER_API_KEY. Set it in your environment to enable insights.</p>
      )}
      
      {!isLoading && insights.status === "no_data" && (
        <p className="text-gray-600 text-sm">No sessions to analyze yet.</p>
      )}

      {!isLoading && (insights.status === "fresh" || insights.status === "cached") && insights.insights && (
        <>
          {/* Recommendations - Featured Section */}
          {insights.insights.recommendations && Array.isArray(insights.insights.recommendations) && insights.insights.recommendations.length > 0 && (
            <div className="bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg p-6 mb-6 border-2 border-yellow-300 shadow-md">
              <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-3xl">💡</span> Key Recommendations
              </h3>
              <ul className="space-y-3">
                {insights.insights.recommendations.map((item: string, idx: number) => (
                  <li key={idx} className="text-base text-gray-800 leading-relaxed flex items-start gap-3 bg-white/60 p-3 rounded-md">
                    <span className="text-yellow-600 text-xl font-bold mt-0.5">→</span>
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Task Categories & Prompt Types - Featured Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Task Categories */}
            {insights.insights.task_categories && Array.isArray(insights.insights.task_categories) && insights.insights.task_categories.length > 0 && (
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-6 border-2 border-purple-300 shadow-md">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">📋</span> Task Categories
                </h3>
                <ul className="space-y-2.5">
                  {insights.insights.task_categories.map((item: string, idx: number) => (
                    <li key={idx} className="text-sm text-gray-800 leading-relaxed flex items-start gap-2 bg-white/60 p-2.5 rounded-md">
                      <span className="text-purple-600 text-lg font-bold">•</span>
                      <span className="font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Prompt Types */}
            {insights.insights.prompt_types && Array.isArray(insights.insights.prompt_types) && insights.insights.prompt_types.length > 0 && (
              <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg p-6 border-2 border-cyan-300 shadow-md">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">💬</span> Prompt Types
                </h3>
                <ul className="space-y-2.5">
                  {insights.insights.prompt_types.map((item: string, idx: number) => (
                    <li key={idx} className="text-sm text-gray-800 leading-relaxed flex items-start gap-2 bg-white/60 p-2.5 rounded-md">
                      <span className="text-cyan-600 text-lg font-bold">•</span>
                      <span className="font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Summary - Full Width */}
          {insights.insights.summary && Array.isArray(insights.insights.summary) && insights.insights.summary.length > 0 && (
            <div className="bg-white rounded-lg p-5 mb-4 border border-blue-100 shadow-sm">
              <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center gap-2">
                <span className="text-xl">📊</span> Summary
              </h3>
              <ul className="space-y-2">
                {insights.insights.summary.map((item: string, idx: number) => (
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
              const list = (insights.insights?.[key as keyof typeof insights.insights] || []) as string[];
              if (!Array.isArray(list) || list.length === 0) return null;
              return (
                <div key={key} className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center gap-1">
                    <span>{icon}</span> {title}
                  </h3>
                  <ul className="space-y-1.5">
                    {list.map((item: string, idx: number) => (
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
              const list = (insights.insights?.[key as keyof typeof insights.insights] || []) as string[];
              if (!Array.isArray(list) || list.length === 0) return null;
              const borderColor = color === "green" ? "border-green-200" : "border-red-200";
              const bgColor = color === "green" ? "bg-green-50" : "bg-red-50";
              return (
                <div key={key} className={`${bgColor} rounded-lg p-4 border ${borderColor} shadow-sm`}>
                  <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center gap-1">
                    <span>{icon}</span> {title}
                  </h3>
                  <ul className="space-y-1.5">
                    {list.map((item: string, idx: number) => (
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

          {/* What Works & What Doesn't */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {[
              { key: "what_works", icon: "✨", title: "What Works", color: "emerald" },
              { key: "what_doesnt_work", icon: "❌", title: "What Doesn't Work", color: "orange" }
            ].map(({ key, icon, title, color }) => {
              const list = (insights.insights?.[key as keyof typeof insights.insights] || []) as string[];
              if (!Array.isArray(list) || list.length === 0) return null;
              const borderColor = color === "emerald" ? "border-emerald-200" : "border-orange-200";
              const bgColor = color === "emerald" ? "bg-emerald-50" : "bg-orange-50";
              const bulletColor = color === "emerald" ? "text-emerald-600" : "text-orange-600";
              return (
                <div key={key} className={`${bgColor} rounded-lg p-4 border ${borderColor} shadow-sm`}>
                  <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center gap-1">
                    <span>{icon}</span> {title}
                  </h3>
                  <ul className="space-y-1.5">
                    {list.map((item: string, idx: number) => (
                      <li key={idx} className="text-xs text-gray-700 leading-snug flex items-start gap-1">
                        <span className={bulletColor} style={{marginTop: "2px"}}>•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Outliers */}
          {insights.insights.outliers && Array.isArray(insights.insights.outliers) && insights.insights.outliers.length > 0 && (
            <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center gap-1">
                <span>🔍</span> Outliers
              </h3>
              <ul className="space-y-1.5">
                {insights.insights.outliers.map((item: string, idx: number) => (
                  <li key={idx} className="text-xs text-gray-600 leading-snug flex items-start gap-1">
                    <span className="text-indigo-500 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {!isLoading && insights.status === "error" && (
        <p className="text-red-700 text-sm">Error generating insights: {insights.error}</p>
      )}
      
      {!isLoading && (insights.status === "fresh" || insights.status === "cached") && (
        <p className="mt-4 text-xs text-gray-500">Source: {insights.status} • Generated: {insights.created_at}</p>
      )}
    </div>
  );
}

