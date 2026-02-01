// src/app/[preschoolIdentifier]/(admin)/fees/reports/outstanding-dues/page.tsx

import OutstandingDuesReportClient from "./client";
import { fetchOutstandingDuesReport } from "@/lib/actions/fees/reports/fetch-outstanding-report"; // ✅ Import the new action
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Outstanding Dues Report",
};

export default async function OutstandingDuesReportServerPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  // By using this signature, `params` is now a regular object, not a promise.
  const { preschoolIdentifier } = await  params;
  
  const reportData = await fetchOutstandingDuesReport(preschoolIdentifier);

  return (
    <div className="space-y-4 p-4 md:p-6">
      <Link
        href={`/${preschoolIdentifier}/fees/reports`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Reports Index
      </Link>
      <OutstandingDuesReportClient reportData={reportData} />
    </div>
  );
}