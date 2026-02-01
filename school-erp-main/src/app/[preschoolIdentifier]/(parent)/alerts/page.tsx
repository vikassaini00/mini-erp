import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation"; // Import notFound for auth checks
import { ChevronLeft } from "lucide-react";

// ✅ Import the shared layout action for authentication
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";

import { fetchAllUserAlerts } from "@/lib/actions/alerts/fetchAlertsAction";
import { AlertCenter } from "@/components/alerts/AlertCenter";

export const metadata: Metadata = {
  title: "Alert Center | Parent Portal",
  description: "View all your important notifications, alerts, and updates from the school.",
};

export default async function ParentAlertsPage({
  params: promiseParams,
}: {
  params: Promise<{
    preschoolIdentifier: string;
  }>;
}) {
  const { preschoolIdentifier } = await promiseParams;

  // ✅ STEP 1: Perform authentication and role check
  // This ensures only a valid parent for this school can see this page.
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  // If the user is not a parent or not logged in, the RPC returns null.
  if (!layoutData || layoutData.role !== "parent") {
    return notFound();
  }

  // ✅ STEP 2: Fetch alerts now that we know the user is authenticated
  const allAlerts = await fetchAllUserAlerts();

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-8">
      <Link
        href={`/${preschoolIdentifier}/parent-dashboard`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
      >
        <ChevronLeft className="mr-1 h-4 w-4" />
        Back to Dashboard
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Alert Center
        </h1>
        <p className="text-muted-foreground mt-1">
          A complete history of all your notifications and alerts.
        </p>
      </div>

      <div className="pt-4">
        <AlertCenter initialAlerts={allAlerts} />
      </div>
    </div>
  );
}