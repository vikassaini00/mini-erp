// src/app/[preschoolIdentifier]/(parent)/health/page.tsx
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import { getParentLayoutData, fetchComprehensiveHealthDataForParent } from "@/lib/actions/parent"; 
import HealthClientPage from "./client";

export const metadata: Metadata = { title: "Health & Vaccination" };

export default async function HealthServerPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  // --- Authentication ---
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const callbackUrl = `/${preschoolIdentifier}/parent/health`;
    redirect(`/login?role=parent&callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  const parentAuthUserId = user.id;

  // --- Layout Data ---
  const layoutData = await getParentLayoutData(preschoolIdentifier, parentAuthUserId);
  if (!layoutData) {
    notFound();
  }

  // --- Health Data Fetching ---
  const healthData = await fetchComprehensiveHealthDataForParent(
    layoutData.childrenInfo.map((c) => c.student_id)
  );

  if (!healthData) {
    return <div>Could not load health information. Please try again.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b">
        <h1 className="text-3xl font-bold tracking-tight">Health & Vaccination</h1>
        <p className="text-muted-foreground">
          View allergies, conditions, medications, and vaccination history for your children.
        </p>
      </div>

      <HealthClientPage
        healthData={healthData}
        preschoolId={preschoolIdentifier}
        parentAuthUserId={parentAuthUserId}
      />
    </div>
  );
}
