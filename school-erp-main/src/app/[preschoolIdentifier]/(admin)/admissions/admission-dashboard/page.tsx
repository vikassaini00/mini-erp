import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Users, List } from "lucide-react";

import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import { getDashboardKpis, getDashboardFunnel, getDashboardSourceReport } from '@/lib/actions/admission/applications/dashboardActions';
import { getInquiriesList } from "@/lib/actions/admission/applications/inquiryActions";
import Link from 'next/link';

import { KpiCards } from './_components/kpi-cards';
import { AdmissionFunnelChart } from './_components/admission-funnel-chart';
import { SourcePieChart } from './_components/source-pie-chart';
import { RecentInquiriesTable } from './_components/recent-inquiries-table';
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Admissions Dashboard",
};

export default async function AdmissionsDashboardPage({ params }: { params: Promise<{ preschoolIdentifier: string }>}) {
  const { preschoolIdentifier } = await params;

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData) notFound();

  const preschoolId = layoutData.preschool.id;

  const [kpiData, funnelData, sourceData, recentInquiries] = await Promise.all([
    getDashboardKpis(preschoolId),
    getDashboardFunnel(preschoolId),
    getDashboardSourceReport(preschoolId),
    getInquiriesList(preschoolId)
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Admissions Dashboard</h1>
          <p className="text-muted-foreground">An overview of your entire admission pipeline.</p>
        </div>
        <div className="flex space-x-4">
          <Button asChild variant="outline">
            <Link href={`/${preschoolId}/admissions/new`}>
              <span className="flex items-center">
                <Users className="mr-2 h-4 w-4" /> New Student Admission
              </span>
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/${preschoolIdentifier}/admissions/applications`}>
              <span className="flex items-center">
                <List className="mr-2 h-4 w-4" /> View All Applications
              </span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Row 1: KPI Cards */}
      <KpiCards data={kpiData} preschoolIdentifier={preschoolIdentifier} />

      {/* Row 2: Charts */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <AdmissionFunnelChart data={funnelData} />
        </div>
        <div className="lg:col-span-2">
          <SourcePieChart data={sourceData} />
        </div>
      </div>

      {/* Row 3: Recent Inquiries */}
      <RecentInquiriesTable 
        inquiries={recentInquiries.slice(0, 5)}
        preschoolIdentifier={preschoolIdentifier}
      />
    </div>
  );
}
