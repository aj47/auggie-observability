"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

interface DashboardControlsProps {
  enableLLM: boolean;
  sessionCount: number;
}

export default function DashboardControls({ enableLLM, sessionCount }: DashboardControlsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isChangingCount, setIsChangingCount] = useState(false);

  const handleSessionCountChange = (newCount: string) => {
    setIsChangingCount(true);
    startTransition(() => {
      router.push(`/dashboard?llm=1&sessions=${newCount}`);
    });
  };

  return (
    <div className="mt-4 flex flex-wrap items-center gap-4">
      <Link
        href="/"
        className="text-blue-600 hover:text-blue-800 underline"
      >
        ← Back to Home
      </Link>
      <div className="text-sm text-gray-600 flex items-center gap-2">
        <span>LLM analysis:</span>
        {enableLLM ? (
          <>
            <span className="font-medium text-green-700">Enabled</span>
            <Link href={`/dashboard?llm=0&sessions=${sessionCount}`} className="underline text-gray-600 hover:text-gray-800">(disable)</Link>
          </>
        ) : (
          <>
            <span className="font-medium text-gray-700">Disabled</span>
            <Link href={`/dashboard?llm=1&sessions=${sessionCount}`} className="underline text-gray-600 hover:text-gray-800">(enable)</Link>
          </>
        )}
      </div>
      {enableLLM && (
        <div className="text-sm text-gray-600 flex items-center gap-2">
          <span>Analyze:</span>
          <div className="relative">
            <select
              value={sessionCount}
              onChange={(e) => handleSessionCountChange(e.target.value)}
              disabled={isChangingCount || isPending}
              className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="30">Last 30 sessions</option>
              <option value="50">Last 50 sessions</option>
              <option value="100">Last 100 sessions</option>
              <option value="0">All sessions</option>
            </select>
            {(isChangingCount || isPending) && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                <div className="animate-spin h-3 w-3 border-2 border-blue-600 border-t-transparent rounded-full"></div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

