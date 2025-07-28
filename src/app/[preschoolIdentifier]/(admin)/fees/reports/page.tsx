// src/app/[preschoolIdentifier]/(admin)/fees/reports/page.tsx
import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Users, FilePieChart, ListFilter, Percent, ChevronLeft } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fee Reports",
};

interface FeeReportLink {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
}

export default async function FeeReportsIndexPage(props: { params: Promise<{ preschoolIdentifier: string }> }) {
  const params = await props.params;
  const { preschoolIdentifier } = params;

  const reports: FeeReportLink[] = [
    { title: "Collections Summary", description: "Total fees collected by period, mode, etc.", href: `/${preschoolIdentifier}/admin/fees/reports/collections-summary`, icon: <DollarSign /> },
    { title: "Outstanding Dues Report", description: "Detailed list of all pending and overdue fees.", href: `/${preschoolIdentifier}/admin/fees/reports/outstanding-dues`, icon: <FilePieChart /> },
    { title: "Student Fee Ledger Report", description: "Individual student payment histories.", href: `/${preschoolIdentifier}/admin/fees/reports/student-ledger`, icon: <Users /> },
    { title: "Discount & Waiver Report", description: "Summary of all applied discounts and waivers.", href: `/${preschoolIdentifier}/admin/fees/reports/discounts-summary`, icon: <Percent /> },
    { title: "Fee Structure Utilization", description: "How many students are on each fee structure.", href: `/${preschoolIdentifier}/admin/fees/reports/structure-utilization`, icon: <ListFilter /> },
  ];

  return (
    <div className="space-y-6">
      <Link href={`/${preschoolIdentifier}/fees`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-2">
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Fees Dashboard
      </Link>

      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Financial & Fee Reports</h1>
        <p className="text-muted-foreground">Select a report to view detailed financial insights.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reports.map((report) => (
          <Link href={report.href} key={report.title} className="block hover:no-underline">
            <Card className="hover:shadow-md transition-shadow h-full">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-md font-medium">{report.title}</CardTitle>
                <div className="h-5 w-5 text-primary">{report.icon}</div>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">{report.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
