import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { ExpenseReportClient } from "./_components/client";
import PageHeader from "@/components/admin/layout/PageHeader";

// This is the SERVER component. It can be async.
export default async function ExpenseReportServerPage({
  params
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  // Perform authorization and data fetching on the server
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }

  // Pass the resolved preschoolIdentifier as a simple string prop
  // to the actual client-side page component.
  return (
    <div className="space-y-4">

      <PageHeader
        title="Expense Reports"
        description="View monthly and yearly expense summaries."
      />
      <ExpenseReportClient 
        preschoolIdentifier={preschoolIdentifier} 
      />
    </div>
  );
}