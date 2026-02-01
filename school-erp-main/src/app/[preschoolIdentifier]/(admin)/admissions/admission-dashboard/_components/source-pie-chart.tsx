"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Pie, PieChart, ResponsiveContainer, Tooltip, Cell, Legend } from "recharts";
import type { getDashboardSourceReport } from "@/lib/actions/admission/applications/dashboardActions";

type SourceData = Awaited<ReturnType<typeof getDashboardSourceReport>>;
type SourceEntry = SourceData[number];

interface SourcePieChartProps {
  data?: SourceData;
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#AF19FF"];



const DUMMY_DATA: SourceEntry[] = [
  { source: "Website", count: 45 },
  { source: "Facebook", count: 25 },
  { source: "Referral", count: 15 },
  { source: "Google Ads", count: 10 },
  { source: "Flyers", count: 5 },
];

export function SourcePieChart({ data }: SourcePieChartProps) {
  const chartData = data && data.length > 0 ? data : DUMMY_DATA;

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Inquiries by Source</CardTitle>
        <CardDescription>Breakdown of where your leads come from.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Tooltip
              cursor={{ fill: "hsl(var(--muted))" }}
              contentStyle={{
                background: "hsl(var(--background))",
                borderColor: "hsl(var(--border))",
              }}
            />
            <Legend layout="horizontal" verticalAlign="bottom" align="center" />
            <Pie
              data={chartData}
              dataKey="count"
              nameKey="source"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              labelLine={true}  // show label lines to connect slices
              label={({ cx, cy, midAngle, outerRadius, percent }) => {
                // Calculate label position slightly outside the outerRadius
                const RADIAN = Math.PI / 180;
                const radius = outerRadius + 15; // 15px outside outerRadius
                const x = cx + radius * Math.cos(-midAngle * RADIAN);
                const y = cy + radius * Math.sin(-midAngle * RADIAN);

                return (
                  <text
                    x={x}
                    y={y}
                    fill="#000" // black color for numbers
                    textAnchor={x > cx ? "start" : "end"}
                    dominantBaseline="central"
                    fontWeight="bold"
                    fontSize={12}
                  >
                    {`${(percent * 100).toFixed(0)}%`}
                  </text>
                );
              }}
            >
              {chartData.map((_entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
