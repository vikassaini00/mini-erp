"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

type LeadDataPoint = {
  status: string;
  count: number;
};

interface LeadsFunnelChartProps {
  leadData: LeadDataPoint[];
}

export function LeadsFunnelChart({ leadData }: LeadsFunnelChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Lead Funnel</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={leadData}>
            <XAxis dataKey="status" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#8884d8" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
