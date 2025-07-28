'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BellRing, FilePlus2, Users } from 'lucide-react';

interface DashboardKpis {
  new_inquiries_last_7_days: number;
  pending_applications_count: number;
  todays_follow_ups_count: number;
}

interface KpiCardsProps {
  data: DashboardKpis | null;
  preschoolIdentifier: string;
}

const defaultKpis: DashboardKpis = {
  new_inquiries_last_7_days: 0,
  pending_applications_count: 0,
  todays_follow_ups_count: 0,
};

export function KpiCards({ data, preschoolIdentifier }: KpiCardsProps) {
  const kpis = data ?? defaultKpis;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      
      {/* New Inquiries */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">New Inquiries (7 Days)</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{kpis.new_inquiries_last_7_days}</div>
          <Link
            href={`/${preschoolIdentifier}/admissions/inquiries`}
            className="text-xs text-muted-foreground flex items-center hover:underline"
          >
            View all inquiries <ArrowRight className="ml-1 h-3 w-3" />
          </Link>
        </CardContent>
      </Card>

      {/* Pending Applications */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pending Applications</CardTitle>
          <FilePlus2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{kpis.pending_applications_count}</div>
          <Link
            href={`/${preschoolIdentifier}/admissions/applications?status=Pending`}
            className="text-xs text-muted-foreground flex items-center hover:underline"
          >
            Review applications now <ArrowRight className="ml-1 h-3 w-3" />
          </Link>
        </CardContent>
      </Card>

      {/* Today's Follow-ups */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Today&apos;s Follow-ups</CardTitle>
          <BellRing className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{kpis.todays_follow_ups_count}</div>
          <p className="text-xs text-muted-foreground">
            Tasks from your inquiry list
          </p>
        </CardContent>
      </Card>

    </div>
  );
}
