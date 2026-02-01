"use client";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

// Assuming data from your DB function: { month_start: string, total_collected: number }[]
interface ChartProps {
  data?: { month_start: string; total_collected: number }[];
}

// Helper to format currency
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
};

export function MonthlyCollectionsChart({ data = [] }: ChartProps) { 
  console.log('[MonthlyCollectionsChart] Received data prop:', data);  
  const chartData = data.map(item => ({
    name: new Date(item.month_start).toLocaleString('default', { month: 'short' }),
    total: item.total_collected / 100, // Convert from paisa
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Fee Collections</CardTitle>
        <CardDescription>Total fees collected over the last few months.</CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <XAxis
              dataKey="name"
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${formatCurrency(value as number)}`}
            />
            <Tooltip
              cursor={{ fill: 'hsl(var(--muted))' }}
              contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
              formatter={(value) => formatCurrency(value as number)}
            />
            <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}