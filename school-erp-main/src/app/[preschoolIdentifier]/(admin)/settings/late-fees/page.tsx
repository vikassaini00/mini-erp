
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { fetchLateFeeSettingsAction } from "@/lib/actions/fees/lateFeeActions";
import LateFeeSettingsClientPage from "./client";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Late Fee Settings",
};

export default async function LateFeesPage({
  params,
}: {
  // Use the Promise type as required by your build environment
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  // Await the promise to get the actual params object
  const resolvedParams = await params;
  const { preschoolIdentifier } = resolvedParams;

  // --- Authorization & Core Data ---
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || (layoutData.role !== 'admin' && layoutData.role !== 'principal')) {
    return notFound();
  }
  const preschoolId = layoutData.preschool.id;

  // --- Page-Specific Data ---
  const initialSettings = await fetchLateFeeSettingsAction(preschoolId);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Late Fee Automation Settings</CardTitle>
          <CardDescription>
            Configure the settings for automatically applying late fees to overdue invoices.
            These settings apply to the entire preschool.
          </CardDescription>
        </CardHeader>
      </Card>
      
      <LateFeeSettingsClientPage
        initialSettings={initialSettings}
        preschoolId={preschoolId}
        preschoolIdentifier={preschoolIdentifier}
      />
    </div>
  );
}