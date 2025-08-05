"use client";

import { Funnel, FunnelChart, LabelList, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

// Assuming data from your DB function: { stage: string, value: number }[]
interface FunnelProps {
  // ✅ Step 1: Mark the data prop as potentially optional
  data?: { stage: string; value: number }[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

// ✅ Step 2: Provide a default empty array `[]` for the data prop
export function AdmissionsFunnel({ data = [] }: FunnelProps) {

  // ✅ Step 3: Add a "no data" state for a better user experience
  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Admissions Funnel</CardTitle>
          <CardDescription>Current snapshot of the admission pipeline.</CardDescription>
        </CardHeader>
        <CardContent className="flex h-[300px] items-center justify-center">
          <p className="text-sm text-muted-foreground">No admission data to display</p>
        </CardContent>
      </Card>
    );
  }

  // This code will now only run if `data` is a non-empty array
  const funnelData = data.map((item, index) => ({
    ...item,
    fill: COLORS[index % COLORS.length]
  }));
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Admissions Funnel</CardTitle>
        <CardDescription>Current snapshot of the admission pipeline.</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <FunnelChart>
            <Tooltip
              contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
            />
            <Funnel
              dataKey="value"
              data={funnelData}
              isAnimationActive
            >
              <LabelList position="right" fill="#000" stroke="none" dataKey="stage" className="text-xs font-semibold" />
            </Funnel>
          </FunnelChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}