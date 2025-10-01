"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ToolUsage {
  tool_name: string;
  count: number;
}

export default function ToolUsageChart({ data }: { data: ToolUsage[] }) {
  // Calculate dynamic height based on number of items (minimum 400px, 40px per item)
  const chartHeight = Math.max(400, data.length * 40);

  return (
    <div className="w-full" style={{ height: `${chartHeight}px` }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis
            dataKey="tool_name"
            type="category"
            width={200}
            tick={{ fontSize: 11 }}
            interval={0}
          />
          <Tooltip />
          <Bar dataKey="count" fill="#10b981" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

