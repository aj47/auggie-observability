"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface SessionDuration {
  session_id: string;
  duration_seconds: number;
}

export default function DurationChart({ data }: { data: SessionDuration[] }) {
  const chartData = data.map((item, index) => ({
    index: index + 1,
    duration_minutes: Math.round(item.duration_seconds / 60),
    session_id: item.session_id,
  }));

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="index"
            name="Session"
            label={{ value: "Session Index", position: "insideBottom", offset: -5 }}
          />
          <YAxis
            dataKey="duration_minutes"
            name="Duration"
            label={{ value: "Duration (minutes)", angle: -90, position: "insideLeft" }}
          />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            content={({ payload }) => {
              if (payload && payload.length > 0) {
                const data = payload[0].payload;
                return (
                  <div className="bg-white p-2 border border-gray-300 rounded shadow">
                    <p className="text-sm">
                      Duration: {data.duration_minutes} minutes
                    </p>
                    <p className="text-xs text-gray-500">
                      {data.session_id.substring(0, 8)}...
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Scatter data={chartData} fill="#f59e0b" />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

