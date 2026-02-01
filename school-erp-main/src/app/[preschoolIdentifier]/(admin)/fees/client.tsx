"use client";

import React from "react";
import Link from "next/link";

// --- Recharts Imports ---
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
// --- Icon Imports ---
import { 
  DollarSign, 
  FileText, 
  Percent, 
  Settings, 
  Users, 
  Receipt, 
  Bell, 
  AlertTriangle, 
  BadgeCheck,
  BarChart2
} from "lucide-react";
// Assuming your types file is updated to expect snake_case for stats
import { type FeesDashboardData } from "@/lib/types/feeTypes";

// Prop interface is honest that data can be null
interface FeesManagementClientProps {
  data: FeesDashboardData | null;
}

// Helper to format currency consistently across the dashboard
const formatCurrency = (paisa: number | null | undefined): string => {
  const amountInRupees = (paisa || 0) / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amountInRupees);
};


// --- Main Client Component ---
export default function FeesManagementClient({ data }: FeesManagementClientProps) {
  // A guard clause prevents crashes if the server sends no data.
  if (!data || !data.stats) {
    return (
      <div className="flex items-center justify-center h-full p-8 border rounded-lg bg-card">
        <div className="text-center text-muted-foreground">
          <h2 className="text-lg font-semibold">Data Not Available</h2>
          <p>Could not load the fees dashboard at this time. Please try again later.</p>
        </div>
      </div>
    );
  }

  const { preschoolId, stats, monthlyTrend } = data;
  
  const quickLinks = [
    { label: "Fee Structures", href: `/${preschoolId}/fees/structures`, icon: <Settings className="h-5 w-5"/>, description: "Define tuition, activity fees, etc." },
    { label: "All Student Dues", href: `/${preschoolId}/fees/list`, icon: <Users className="h-5 w-5"/>, description: "View and manage all outstanding payments." },
    { label: "Record Payment", href: `/${preschoolId}/fees/payments/new`, icon: <Receipt className="h-5 w-5"/>, description: "Log offline or manual payments." },
    { label: "Payment History", href: `/${preschoolId}/fees/payments`, icon: <FileText className="h-5 w-5"/>, description: "Browse all recorded transactions." },
    { label: "Discounts & Waivers", href: `/${preschoolId}/fees/discounts`, icon: <Percent className="h-5 w-5"/>, description: "Manage fee concessions." },
    { label: "Fee Reports", href: `/${preschoolId}/fees/reports`, icon: <BarChart2 className="h-5 w-5" />, description: "Generate and view financial reports." },
  ];
  
  // This data can be made dynamic later by adding it to the RPC function
  const classCollectionData = [
      { name: "Playgroup", value: 120000 }, { name: "Nursery", value: 150000 },
      { name: "LKG", value: 180000 }, { name: "UKG", value: 175000 },
  ];
  
  const PIE_COLORS = ["#FBBF24", "#F59E0B", "#D97706", "#B45309"];

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Fees & Billing Dashboard</h1>
        <p className="text-muted-foreground">Your financial command center for the preschool.</p>
      </div>

      {/* Row 1: Key Performance Indicators (KPIs) */}
      {/* ✅ FIX: All properties now consistently use snake_case from your RPC. */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Outstanding Dues" value={formatCurrency(stats.total_outstanding)} description={`from ${stats.outstanding_invoice_count} invoices`} icon={<DollarSign />} />
        <StatCard title="Collected This Month" value={formatCurrency(stats.collected_this_month)} description={`vs ${formatCurrency(stats.collected_last_month)} last month`} icon={<BadgeCheck className="text-green-500" />} />
        <ActionableStatCard title="Overdue Invoices" value={(stats.overdue_invoice_count ?? 0).toString()} description={`Totaling ${formatCurrency(stats.overdue_invoice_total)}`} actionLabel="Send Reminders" actionHref={`/${preschoolId}/fees/reminders`} icon={<Bell className="text-orange-500" />} />
        <ActionableStatCard title="Pending Waivers" value={(stats.pending_waiver_count ?? 0).toString()} description={`Totaling ${formatCurrency(stats.pending_waiver_total)}`} actionLabel="Review Now" actionHref={`/${preschoolId}/fees/waivers`} icon={<AlertTriangle className="text-yellow-500" />} />
      </div>

      {/* Row 2: Visual Reports & Trends (Using Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Monthly Collections Trend</CardTitle>
            <CardDescription>Collections over the last 6 months.</CardDescription>
          </CardHeader>
          <CardContent className="h-80 pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrend} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="month_start" axisLine={false} tickLine={false} fontSize={12} stroke="hsl(var(--muted-foreground))" tickFormatter={(dateStr) => new Date(dateStr).toLocaleString('default', { month: 'short' })} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" tickFormatter={(value) => `₹${Math.round(Number(value) / 1000)}k`} />
                <Tooltip 
                  cursor={{ fill: 'hsla(var(--muted), 0.5)' }}
                  contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}
                  formatter={(value) => formatCurrency(Number(value))}
                />
                <Bar dataKey="total_collected" name="Collected" fill="#3b82f6"  radius={[4, 4, 0, 0]}  />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Collection by Class</CardTitle>
            <CardDescription>Current month's collection status.</CardDescription>
          </CardHeader>
          <CardContent className="h-80 flex flex-col items-center justify-center p-6">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie data={classCollectionData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} labelLine={false}>
                        {classCollectionData.map((_entry, index) => ( <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} /> ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Legend iconSize={12} />
                </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      
      {/* Row 3: Quick Links */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Links</CardTitle>
          <CardDescription>Navigate to common fee management tasks.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-6">
          {quickLinks.map(link => (
            <Link href={link.href} key={link.label} className="block rounded-lg border bg-card p-4 transition-shadow hover:shadow-lg h-full">
              <div className="flex items-center gap-3 mb-2 text-primary"> {link.icon} <h3 className="font-semibold">{link.label}</h3> </div>
              <p className="text-xs text-muted-foreground">{link.description}</p>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

// --- Helper Components ---
const StatCard = ({ title, value, description, icon }: { title: string, value: string, description: string, icon: React.ReactNode }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <div className="h-5 w-5 text-muted-foreground">{icon}</div>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      <p className="text-xs text-muted-foreground">{description}</p>
    </CardContent>
  </Card>
);

const ActionableStatCard = ({ title, value, description, actionLabel, actionHref, icon }: { title: string, value: string, description: string, actionLabel: string, actionHref: string, icon: React.ReactNode }) => (
    <Card className="ring-1 ring-primary/40 hover:ring-primary/80 transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <div className="h-5 w-5">{icon}</div>
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground">{description}</p>
            <Button asChild size="sm" className="mt-4 w-full"><Link href={actionHref}>{actionLabel}</Link></Button>
        </CardContent>
    </Card>
);