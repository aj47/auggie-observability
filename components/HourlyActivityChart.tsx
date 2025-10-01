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

interface HourlyActivity {
  hour: string;
  count: number;
}

export default function HourlyActivityChart({ data }: { data: HourlyActivity[] }) {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="hour"
            label={{ value: "Hour of Day", position: "insideBottom", offset: -5 }}
            tickFormatter={(value) => `${value}:00`}
          />
          <YAxis label={{ value: "Sessions", angle: -90, position: "insideLeft" }} />
          <Tooltip
            labelFormatter={(value) => `${value}:00`}
            formatter={(value: number) => [value, "Sessions"]}
          />
          <Bar dataKey="count" fill="#8b5cf6" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

