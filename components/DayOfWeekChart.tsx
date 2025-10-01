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

interface DayOfWeekActivity {
  dow: string;
  day_name: string;
  count: number;
}

export default function DayOfWeekChart({ data }: { data: DayOfWeekActivity[] }) {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="day_name"
            label={{ value: "Day of Week", position: "insideBottom", offset: -5 }}
          />
          <YAxis label={{ value: "Sessions", angle: -90, position: "insideLeft" }} />
          <Tooltip formatter={(value: number) => [value, "Sessions"]} />
          <Bar dataKey="count" fill="#06b6d4" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

