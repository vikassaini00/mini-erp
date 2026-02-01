"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  LabelList,
} from "recharts";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import type { getDashboardFunnel } from "@/lib/actions/admission/applications/dashboardActions";

type FunnelData = Awaited<ReturnType<typeof getDashboardFunnel>>;

interface AdmissionFunnelChartProps {
  data: FunnelData;
}

export function AdmissionFunnelChart({ data }: AdmissionFunnelChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Admission Funnel</CardTitle>
          <CardDescription>Visual representation of your admission pipeline.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">No data available to display funnel.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="lg:col-span-3">
      <CardHeader>
        <CardTitle>Admission Funnel</CardTitle>
        <CardDescription>Graph-style view of each stage&apos;s performance.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            layout="vertical"
            data={[...data].reverse()} // reverse to show top-down flow
            margin={{ top: 10, right: 30, left: 60, bottom: 10 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis type="category" dataKey="stage" />
            <Tooltip />
            <Bar
              dataKey="value"
              fill="#EAB308"
              radius={[0, 8, 8, 0]}
              isAnimationActive
            >
              <LabelList
                dataKey="value"
                position="right"
                fill="#000"
                fontWeight={600}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
