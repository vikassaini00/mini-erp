//src/spp/[preschoolIdentifier]/(parent)/children/[childId]/parent-fees/page.tsx

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { getParentLayoutData } from "@/lib/actions/parentActions";
import { getParentFeeDetails } from "@/lib/actions/fees/dues/getParentFeeDetails"; 
import MultiStudentFeesClient from "./MultiStudentFeesClient";
import type { FeeDetailsForParent } from "@/lib/types/parentTypes";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Fees & Billing",
  };
}



export default async function FeesManagementServerPage({ params }: {params: Promise<{preschoolIdentifier: string;childId: string }>;}) {
  const { preschoolIdentifier, childId: initialChildIdFromUrl } = await params;
  
  // ✅ LOG: Announce start of component execution
  console.log(`[FeesPage] Rendering for preschool: ${preschoolIdentifier}, initial childId from URL: ${initialChildIdFromUrl}`);

  // --- Authentication ---
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user?.id) {
    console.warn("[FeesPage AUTH] No user found. Redirecting to login.");
    const callbackUrl = `/${preschoolIdentifier}/children/${initialChildIdFromUrl}/parent-fees`;
    redirect(`/login?role=parent&callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  const userId = user.id;
  console.log(`[FeesPage AUTH] Authenticated user ID: ${userId}`);

  // --- Core Layout & Authorization ---
  const layoutData = await getParentLayoutData(preschoolIdentifier, userId);
  if (!layoutData) {
    console.error(`[FeesPage DATA] Parent layout data not found for user ${userId}. Triggering 404.`);
    notFound();
  }
  const { childrenInfo } = layoutData;
  console.log(`[FeesPage DATA] Layout data found. Parent has ${childrenInfo.length} children.`);

  // --- Page-Specific Data Fetching ---
  let allFeeData: FeeDetailsForParent[] = [];

  // ✅ LOG: Wrap data fetching in a try/catch block for robust error handling
  try {
    console.log(`[FeesPage] Kicking off ${childrenInfo.length} parallel fee data promises...`);
    const allFeeDataPromises = childrenInfo.map(child => getParentFeeDetails(child.student_id));
    const allFeeDataResults = await Promise.all(allFeeDataPromises);

    console.log("[FeesPage] Promise.all finished. Raw results (including potential nulls):", JSON.stringify(allFeeDataResults, null, 2));

    // Filter out any null results
    allFeeData = allFeeDataResults.filter((data): data is FeeDetailsForParent => data !== null);
    console.log(`[FeesPage] Filtered data. ${allFeeData.length} of ${childrenInfo.length} children have valid fee data.`);

  } catch (error) {
    console.error("[FeesPage CRITICAL ERROR] A critical error occurred while fetching fee data:", error);
    // Render a user-friendly error state instead of crashing
    return (
      <div className="p-6 text-center text-destructive">
        <h2>Something Went Wrong</h2>
        <p>We were unable to load the fee details. Please try again later or contact support.</p>
        <p className="text-xs text-muted-foreground mt-4">Check the server logs for the full error message.</p>
      </div>
    );
  }

  if (allFeeData.length === 0) {
    console.warn(`[FeesPage WARN] No valid fee data found for any children of user: ${userId}. Rendering empty state.`);
    return (
      <div className="p-6 text-center text-muted-foreground">
        <h2>No Fee Data Available</h2>
        <p>No fee records were found for your children. Please contact the preschool administrator if you believe this is an error.</p>
      </div>
    );
  }

  // --- Smart Default Student Selection Logic ---
  let defaultStudentId = initialChildIdFromUrl;
  const validChildIds = allFeeData.map(fee => fee.student_id);

  if (defaultStudentId === 'default' || !validChildIds.includes(defaultStudentId)) {
    const reason = defaultStudentId === 'default' ? "URL was 'default'" : `URL childId '${defaultStudentId}' not in valid list`;
    const newDefaultId = allFeeData[0].student_id;
    console.log(`[FeesPage] Adjusting default student. Reason: ${reason}. Old: '${defaultStudentId}', New: '${newDefaultId}'.`);
    defaultStudentId = newDefaultId;
  } else {
    console.log(`[FeesPage] Using valid childId from URL as default: ${defaultStudentId}`);
  }

  // ✅ LOG: Announce final step before rendering client component
  console.log(`[FeesPage] Rendering client component <MultiStudentFeesClient> with ${allFeeData.length} fee data sets and default ID ${defaultStudentId}.`);

  return (
    <div className="space-y-6 px-4 sm:px-6 lg:px-8">
      <Link
        href={`/${preschoolIdentifier}/parent-dashboard`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Dashboard
      </Link>
      <div className="pb-4 border-b">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Fees & Billing</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          View and manage fee dues for each of your children.
        </p>
      </div>
      <MultiStudentFeesClient
        feeDataList={allFeeData}
        defaultStudentId={defaultStudentId}
      />
    </div>
  );
}