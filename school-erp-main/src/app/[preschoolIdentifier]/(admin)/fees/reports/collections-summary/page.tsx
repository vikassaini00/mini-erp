// src/app/[preschoolId]/(admin)/fees/reports/collections-summary/page.tsx
import CollectionsSummaryClientPage from "./client";
import type { CollectionSummaryData } from "./client";
// import { fetchCollectionsSummaryReportAction } from "@/lib/actions/reportActions";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns";

export const metadata: Metadata = {
  title: "Collections Summary Report",
};

async function getCollectionsSummaryData(
  preschoolId: string,
  dateFromStr: string,
  dateToStr: string
): Promise<CollectionSummaryData> {
  console.log("SERVER: Fetching collections summary for preschool:", preschoolId, "from", dateFromStr, "to", dateToStr);
  // const data = await fetchCollectionsSummaryReportAction(preschoolId, dateFromStr, dateToStr);
  // return data || { totalCollected: 0, breakdownByPaymentMode: [] };

  // Dummy Data
  return {
    totalCollected: Math.random() * 20000 + 10000,
    breakdownByPaymentMode: [
      { mode: "UPI", total_amount: Math.random() * 10000, count: Math.floor(Math.random() * 100) + 20 },
      { mode: "Cash", total_amount: Math.random() * 5000, count: Math.floor(Math.random() * 50) + 10 },
      { mode: "Bank Transfer", total_amount: Math.random() * 5000, count: Math.floor(Math.random() * 30) + 5 },
    ],
    breakdownByFeeType: [
        { fee_type_name: "Tuition Fee", total_amount: Math.random() * 15000, count: Math.floor(Math.random() * 120) + 30},
        { fee_type_name: "Activity Fee", total_amount: Math.random() * 3000, count: Math.floor(Math.random() * 80) + 15},
    ]
  };
}

export default async function CollectionsSummaryServerPage(
  props: {
    params: Promise<{ preschoolId: string }>;
    searchParams?: Promise<{ dateStart?: string; dateEnd?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { preschoolId } = params;
  // Default to current month if no date range is provided
  const today = new Date();
  const defaultDateFrom = searchParams?.dateStart || format(startOfMonth(subMonths(today,1)), "yyyy-MM-dd"); // Default to start of previous month
  const defaultDateTo = searchParams?.dateEnd || format(endOfMonth(subMonths(today,1)), "yyyy-MM-dd"); // Default to end of previous month

  const reportData = await getCollectionsSummaryData(preschoolId, defaultDateFrom, defaultDateTo);

  return (
    <div className="space-y-4">
        <Link href={`/${preschoolId}/admin/fees/reports`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
            <ChevronLeft className="mr-1 h-4 w-4"/> Back to Reports Index
        </Link>
        <CollectionsSummaryClientPage
            preschoolId={preschoolId}
            initialReportData={reportData}
            initialDateRange={{ from: defaultDateFrom, to: defaultDateTo }}
        />
    </div>
  );
}