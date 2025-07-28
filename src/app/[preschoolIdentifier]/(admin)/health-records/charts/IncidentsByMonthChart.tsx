"use client";

import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

interface IncidentDataItem {
  month: string;
  Illness: number;
  Injury: number;
}

export function IncidentsByMonthChart({ data }: { data: IncidentDataItem[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <XAxis dataKey="month" stroke="#888888" fontSize={12} />
        <YAxis stroke="#888888" fontSize={12} />
        <Tooltip />
        <Legend />
        <Bar dataKey="Illness" fill="#F472B6" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Injury" fill="#60A5FA" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
