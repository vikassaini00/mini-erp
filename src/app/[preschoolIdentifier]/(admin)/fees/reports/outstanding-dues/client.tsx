"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Download,
  Users,
  Banknote,
  Clock,
  AlertCircle,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import type { OutstandingReportData } from "@/lib/actions/fees/reports/fetch-outstanding-report";

const PIE_COLORS = ["#fbbf24", "#f97316", "#ea580c", "#c2410c", "#9a3412"];

const formatCurrency = (paisa: number | null | undefined): string => {
  if (typeof paisa !== "number") return "₹0.00";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(paisa / 100);
};

export default function OutstandingDuesReportClient({
  reportData,
}: {
  reportData: OutstandingReportData | null;
}) {
  if (!reportData || !reportData.kpis) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">No data available.</p>
      </div>
    );
  }

  const { kpis, outstanding_by_class } = reportData;

  const handleExport = () => {
    alert("Exporting Outstanding Dues Report (simulated).");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">
            Outstanding Dues Report
          </h1>
          <p className="text-muted-foreground">
            An aging and categorical analysis of all pending fees.
          </p>
        </div>
        <Button onClick={handleExport} variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Total Outstanding Amount"
          value={formatCurrency(kpis.total_outstanding_paisa)}
          icon={<Banknote />}
        />
        <StatCard
          title="Total Overdue Amount"
          value={formatCurrency(
            kpis.aging.over_30_days_paisa +
              kpis.aging.over_60_days_paisa +
              kpis.aging.over_90_days_paisa
          )}
          icon={<AlertCircle className="text-amber-700" />}
        />
        <StatCard
          title="Students with Dues"
          value={kpis.unique_students_with_dues.toString()}
          icon={<Users />}
        />
        <StatCard
          title="Overdue 60+ Days"
          value={formatCurrency(
            kpis.aging.over_60_days_paisa + kpis.aging.over_90_days_paisa
          )}
          icon={<AlertCircle className="text-destructive" />}
        />
      </div>

      {/* Charts and Aging Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Donut Chart */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Outstanding Dues by Class</CardTitle>
            <CardDescription>
              Proportional breakdown of pending fees.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-96 pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={outstanding_by_class}
                  dataKey="outstanding_paisa"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="60%"
                  outerRadius="80%"
                  paddingAngle={5}
                  labelLine={false}
                >
                  {outstanding_by_class.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(paisa) =>
                    formatCurrency(typeof paisa === "number" ? paisa : Number(paisa))
                  }
                />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Aging Summary */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Dues Aging Summary</CardTitle>
            <CardDescription>
              How long fees have been outstanding.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-6 text-sm">
            <AgingRow label="Current (0–30 days)" value={kpis.aging.current_paisa} />
            <AgingRow label="Over 30 days" value={kpis.aging.over_30_days_paisa} />
            <AgingRow
              label="Over 60 days"
              value={kpis.aging.over_60_days_paisa}
              color="text-amber-600"
            />
            <AgingRow
              label="Over 90 days"
              value={kpis.aging.over_90_days_paisa}
              color="text-destructive font-bold"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Stat Card
const StatCard = ({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <div className="text-muted-foreground">{icon}</div>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
    </CardContent>
  </Card>
);

// Aging Row
const AgingRow = ({
  label,
  value,
  color = "",
}: {
  label: string;
  value: number;
  color?: string;
}) => (
  <div className={`flex justify-between items-center border-b pb-2 ${color}`}>
    <p className="flex items-center gap-2">
      <Clock className="h-4 w-4 opacity-70" /> {label}
    </p>
    <p className="font-semibold font-mono">{formatCurrency(value)}</p>
  </div>
);
