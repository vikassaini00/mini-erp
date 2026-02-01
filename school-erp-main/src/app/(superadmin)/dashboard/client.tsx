"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  Building,
  CreditCard,
  ArrowRight,
  DollarSign,
} from "lucide-react";
import { Persona } from "@fluentui/react-components";
import { AlertUrgent24Regular } from "@fluentui/react-icons";
import type { SuperAdminDashboardData } from "@/lib/types/superAdminTypes"; // It's better to use the central type

interface SuperAdminDashboardClientPageProps {
  initialData: SuperAdminDashboardData;
}

export default function SuperAdminDashboardClientPage({ initialData }: SuperAdminDashboardClientPageProps) {
  const [data] = useState<SuperAdminDashboardData>(initialData);

  if (!data) {
    return <div>Loading dashboard data...</div>;
  }

  // --- THIS IS THE FIX ---
  // The "/(superadmin)" part has been removed from all links.
  const stats = [
    { title: "Total Preschools", value: data.totalPreschools.toString(), icon: Building, link: "/preschools" },
    { title: "Active Subscriptions", value: data.activeSubscriptions.toString(), icon: CreditCard, link: "/preschools?filter=active_subs" },
    { title: "New Signups (Month)", value: data.newSignupsThisMonth.toString(), icon: Users, link: "/preschools?filter=recent_signups" },
    { title: "MRR", value: `$${data.monthlyRecurringRevenue.toFixed(2)}`, icon: DollarSign, link: "/reports/financial" },
  ];
  // --- END OF FIX ---

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold md:text-3xl">Platform Overview</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
            {stat.link && (
                 <CardFooter>
                    <Link href={stat.link} className="w-full">
                        <Button variant="outline" size="sm" className="w-full text-xs">
                            View Details <ArrowRight className="ml-1 h-3 w-3"/>
                        </Button>
                    </Link>
                 </CardFooter>
            )}
          </Card>
        ))}
      </div>

      {/* Main Content Area - Recent Activity & Important Notices */}
      <div className="grid gap-6 md:grid-cols-3 mt-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Recent Platform Activity</CardTitle>
            <CardDescription>
              Latest significant events across the platform.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.recentActivities.length > 0 ? (
              <ul className="space-y-4">
                {data.recentActivities.map((activity) => (
                  <li key={activity.id} className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <Persona
                        name={activity.user}
                        size="extra-small"
                        avatar={{ color: "colorful", name: activity.user.substring(0,1) }}
                      />
                    </div>
                    <div>
                      <p className="text-sm text-foreground">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No recent activity to display.</p>
            )}
          </CardContent>
          <CardFooter>
            {/* --- FIX --- */}
            <Link href="/audit-logs" className="w-full">
                <Button variant="ghost" size="sm" className="w-full text-xs text-muted-foreground">
                    View All Audit Logs <ArrowRight className="ml-1 h-3 w-3"/>
                </Button>
            </Link>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertUrgent24Regular className="text-destructive h-5 w-5" />
              Important Notices
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {data.expiringTrials > 0 ? (
              <div className="p-3 rounded-md bg-destructive/10 border border-destructive/30 text-destructive">
                <p className="text-sm font-medium">
                  {data.expiringTrials} preschool(s) have trials expiring soon.
                </p>
                {/* --- FIX --- */}
                <Link href="/preschools?filter=expiring_trials">
                  <Button variant="link" size="sm" className="p-0 h-auto text-destructive hover:underline">
                    Manage Trials
                  </Button>
                </Link>
              </div>
            ) : (
                 <p className="text-sm text-muted-foreground">No urgent notices.</p>
            )}
            <div className="p-3 rounded-md bg-secondary/50 border">
                 <p className="text-sm text-muted-foreground">Consider running a platform backup this week.</p>
            </div>
            {/* --- FIX --- */}
            <Link href="/settings">
                <Button variant="outline" size="sm" className="w-full text-xs">
                    Go to Platform Settings
                </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </>
  );
}