"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface LanguageItem { language: string; count: number; [key: string]: any }

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#14b8a6", "#a855f7", "#84cc16", "#f97316", "#06b6d4", "#eab308"];

export default function LanguagesChart({ data }: { data: LanguageItem[] }) {
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const display = data.slice(0, 10);
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={display} dataKey="count" nameKey="language" outerRadius={100} label={(e: any) => `${e.language} (${Math.round(100*e.count/total)}%)`}>
            {display.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

