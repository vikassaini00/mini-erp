import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { getProfitLossData } from "@/lib/actions/finance/reports";
import { ProfitLossClient } from "./_components/client";
import PageHeader from "@/components/admin/layout/PageHeader";
import { startOfYear, endOfYear, format } from "date-fns";

// This is the Server Component for the Profit & Loss page.
// Props `params` is a plain object, no Promise and no searchParams passed.
export default async function ProfitAndLossPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== "admin") {
    notFound();
  }

  // You can decide your default date range here without searchParams
  const fromDate = format(startOfYear(new Date()), "yyyy-MM-dd");
  const toDate = format(endOfYear(new Date()), "yyyy-MM-dd");

  const plData = await getProfitLossData(layoutData.preschool.id, fromDate, toDate);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profit & Loss Statement"
        description="A consolidated view of your school's income and expenses."
      />
      <ProfitLossClient
        initialData={plData}
        initialFromDate={fromDate}
        initialToDate={toDate}
      />
    </div>
  );
}
