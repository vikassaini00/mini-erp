"use client";

import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Users, Bus, FileClock, Wrench, Bell } from 'lucide-react';
import { type TransportDashboardData } from '@/lib/types/transportTypes';

interface TransportDashboardClientProps {
    data: TransportDashboardData;
    preschoolIdentifier: string;
}

const formatNumber = (value: number) => new Intl.NumberFormat('en-IN').format(value);

export function TransportDashboardClient({ data, preschoolIdentifier }: TransportDashboardClientProps) {
    const { stats, route_occupancy } = data;

    return (
        <div className="space-y-6">
            {/* Row 1: KPI Cards (This section is correct) */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <ActionableStatCard 
                    title="Enrolled Students" 
                    value={formatNumber(stats.total_students_enrolled)} 
                    actionLabel="Students List"
                    actionHref={`/${preschoolIdentifier}/transport/roster`}
                    icon={<Users />} 
                />
                <ActionableStatCard 
                    title="Active Vehicles" 
                    value={formatNumber(stats.total_active_vehicles)} 
                    actionLabel="Vehicle List" 
                    actionHref={`/${preschoolIdentifier}/transport/vehicles`}
                    icon={<Bus />} 
                />
                <ActionableStatCard 
                    title="Pending Requests" 
                    value={formatNumber(stats.pending_requests_count)} 
                    actionLabel="Review Requests" 
                    actionHref={`/${preschoolIdentifier}/transport/requests`} 
                    icon={<Bell className={stats.pending_requests_count > 0 ? 'text-orange-500' : ''} />} 
                />
                <ActionableStatCard 
                    title="Expiring Docs" 
                    value={formatNumber(stats.expiring_documents_count)} 
                    actionLabel="View Documents" 
                    actionHref={`/${preschoolIdentifier}/transport/vehicles?filter=expiring_docs`} 
                    icon={<FileClock className={stats.expiring_documents_count > 0 ? 'text-yellow-500' : ''} />} 
                />
                <ActionableStatCard 
                    title="Maintenance Due" 
                    value={formatNumber(stats.maintenance_due_count)} 
                    actionLabel="View Schedule" 
                    actionHref={`/${preschoolIdentifier}/transport/maintenance`} 
                    icon={<Wrench className={stats.maintenance_due_count > 0 ? 'text-red-500' : ''} />} 
                />
            </div>

            {/* Row 2: Route Occupancy Chart */}
            <Card>
                <CardHeader>
                    <CardTitle>Route Vacancy & Occupancy</CardTitle>
                </CardHeader>
                <CardContent className="h-96 pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={route_occupancy} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
                            <Tooltip
                                cursor={{ fill: 'hsla(var(--muted), 0.5)' }}
                                contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                                formatter={(value, name) => {
                                    if (name === 'occupancy_percentage') {
                                        return [`${Number(value).toFixed(1)}%`, 'Occupancy'];
                                    }
                                    return [value, name];
                                }}
                                // ✅ THE FIX IS HERE:
                                // The second argument is `payload`, not `props`.
                                // We access `payload[0].payload` to get the data object.
                                labelFormatter={(label, payload) => {
                                    if (payload && payload.length > 0) {
                                      const data = payload[0].payload;
                                      return `${label} (${data.enrolled_students} / ${data.capacity} seats)`;
                                    }
                                    return label;
                                }}
                            />
                            <Bar dataKey="occupancy_percentage" name="Occupancy" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    );
}

// --- Helper Components (These are correct) ---
const StatCard = ({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="h-5 w-5 text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
);
  
const ActionableStatCard = ({ title, value, actionLabel, actionHref, icon }: { title: string, value: string, actionLabel: string, actionHref: string, icon: React.ReactNode }) => (
    <Card className={Number(value) > 0 ? "border-primary/50 ring-1 ring-primary/50" : ""}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <div className="h-5 w-5">{icon}</div>
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            <Button asChild size="sm" variant="outline" className="mt-4 w-full">
                <Link href={actionHref}>{actionLabel}</Link>
            </Button>
        </CardContent>
    </Card>
);