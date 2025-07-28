import FeesManagementClient from "./client";
import { fetchFeesDashboardData } from "@/lib/actions/fees/shared/fetch-dashboard";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPreschoolInfoByIdentifier } from "@/lib/actions/preschoolActions";

export const metadata: Metadata = {
  title: "Fees Management",
};

export default async function FeesManagementServerPage({ params }: { params:Promise< { preschoolIdentifier: string }>; }) {
  const { preschoolIdentifier } = await params;

  // ✅ LOG A: Announce that the page rendering has started.
  console.log(`[Server Page] Rendering FeesManagementServerPage for identifier: ${preschoolIdentifier}`);

  const preschoolInfo = await getPreschoolInfoByIdentifier(preschoolIdentifier);
  if (!preschoolInfo) {
    console.error(`[Server Page] ERROR: Preschool not found for identifier: ${preschoolIdentifier}`);
    return notFound();
  }
  
  console.log(`[Server Page] Preschool found: ${preschoolInfo.name}. Now fetching dashboard data...`);

  // Fetch the data
  const dashboardData = await fetchFeesDashboardData(preschoolInfo.id);
  
  // ✅ LOG B: Log what the server action returned.
  console.log("[Server Page] fetchFeesDashboardData returned:", dashboardData ? "A data object" : "null");

  // This guard clause is excellent and remains.
  if (!dashboardData) {
    console.log("[Server Page] dashboardData is null. Rendering fallback UI.");
    return (
      <div className="flex items-center justify-center h-full p-8 text-center">
        <div>
          <h2 className="text-xl font-semibold text-destructive">Could Not Load Fee Data</h2>
          <p className="text-muted-foreground">
            There was an error fetching the financial dashboard. Please check the server logs for more details.
          </p>
        </div>
      </div>
    );
  }

  console.log("[Server Page] dashboardData is valid. Rendering FeesManagementClient.");
  return <FeesManagementClient data={dashboardData} />;
}