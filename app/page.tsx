"use client";

import { useState } from "react";
import Link from "next/link";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleIngest = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/ingest", {
        method: "POST",
      });

      const data = await response.json();

      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || "Ingestion failed");
      }
    } catch (err: any) {
      setError(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          🤖 Auggie Observability
        </h1>
        <p className="text-gray-600 mb-8">
          AI coding agent insights and analytics for engineering teams
        </p>

        <div className="space-y-4">
          <button
            onClick={handleIngest}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
          >
            {loading ? "Ingesting Sessions..." : "Ingest Session Data"}
          </button>

          {result && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-green-900 mb-2">
                ✓ Ingestion Complete
              </h3>
              <ul className="text-sm text-green-800 space-y-1">
                <li>Total files: {result.total}</li>
                <li>Ingested: {result.ingested}</li>
                <li>Skipped: {result.skipped}</li>
                <li className="text-xs text-green-600 mt-2">
                  Source: {result.sessionsDir}
                </li>
              </ul>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-semibold text-red-900 mb-2">✗ Error</h3>
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <Link
            href="/dashboard"
            className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 text-center"
          >
            View Dashboard
          </Link>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            What you'll get:
          </h2>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">📊</span>
              <span>Sessions per day and activity trends</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">🛠️</span>
              <span>Tool usage statistics and patterns</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">🤖</span>
              <span>AI-powered insights on prompt types and task categories</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">✨</span>
              <span>Success/failure analysis - what works and what doesn't</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">💡</span>
              <span>Actionable recommendations for team productivity</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
