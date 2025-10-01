"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface ToolErrorRate {
  tool_name: string;
  total: number;
  errors: number;
  error_rate_pct: number;
}

export default function ErrorRateChart({ data }: { data: ToolErrorRate[] }) {
  // Color bars based on error rate
  const getColor = (errorRate: number) => {
    if (errorRate >= 20) return "#ef4444"; // red
    if (errorRate >= 10) return "#f59e0b"; // orange
    if (errorRate >= 5) return "#eab308"; // yellow
    return "#10b981"; // green
  };

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" label={{ value: "Error Rate (%)", position: "insideBottom", offset: -5 }} />
          <YAxis
            dataKey="tool_name"
            type="category"
            width={150}
            tick={{ fontSize: 12 }}
          />
          <Tooltip
            content={({ payload }) => {
              if (payload && payload.length > 0) {
                const data = payload[0].payload as ToolErrorRate;
                return (
                  <div className="bg-white p-3 border border-gray-300 rounded shadow">
                    <p className="font-semibold">{data.tool_name}</p>
                    <p className="text-sm">Total: {data.total}</p>
                    <p className="text-sm">Errors: {data.errors}</p>
                    <p className="text-sm">Error Rate: {data.error_rate_pct}%</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar dataKey="error_rate_pct">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getColor(entry.error_rate_pct)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

