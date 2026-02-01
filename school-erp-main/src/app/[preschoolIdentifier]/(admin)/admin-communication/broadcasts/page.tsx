import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";

import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions"; 
import { fetchBroadcastHistoryAction } from "@/lib/actions/communication/broadcasts/fetch";
import BroadcastHistoryClient from "./client";
import { Button } from "@/components/ui/button"; // Use your actual Button component

export const metadata: Metadata = {
  title: "Broadcast History",
};

export default async function BroadcastHistoryPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  // --- Step 1: Get parameters from the URL ---
  const { preschoolIdentifier } = await params;
  console.log("✅ [1. PAGE PARAMS] Starting Broadcast History page render with identifier:", preschoolIdentifier);

  // --- Step 2: Get shared layout data (handles auth, user, preschool info) ---
  console.log("⏳ [2. LAYOUT DATA] Calling getSharedLayoutData...");
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  // --- Step 3: Authorization Check ---
  if (!layoutData) {
    console.error("❌ [3. AUTH] FAILED: getSharedLayoutData returned null. User might not be logged in or not part of this preschool.");
    return notFound();
  }
  console.log("✅ [3. AUTH] Layout data found. User role:", layoutData.role);

  // Page-specific role check
  if (layoutData.role !== 'admin') {
    console.warn(`❌ [3. AUTH] FAILED: User role '${layoutData.role}' is not authorized to view this page.`);
    return notFound();
  }
  console.log("✅ [3. AUTH] User role is 'admin'. Authorization successful.");

  // --- Step 4: Fetch Page-Specific Data (Broadcast History) ---
  const preschoolId = layoutData.preschool.id;
  console.log("⏳ [4. FETCH HISTORY] Calling fetchBroadcastHistoryAction with preschoolId:", preschoolId);
  const broadcastHistory = await fetchBroadcastHistoryAction(preschoolId);

  // --- Step 5: Inspect the Result ---
  console.log(`🔍 [5. FETCH RESULT] Fetched ${broadcastHistory.length} broadcast history items.`);

  // --- Step 6: Render the Client Component with final data ---
  console.log("✅ [6. RENDERING] Passing data to client component.");
  return (
    <div className="space-y-6 p-4 md:p-6">
      <Button asChild variant="outline" className="mb-4">
        <Link href={`/${preschoolIdentifier}/admin-communication`}>
          Back to Broadcasts
        </Link>
      </Button>
      <BroadcastHistoryClient 
        initialBroadcasts={broadcastHistory}
        preschoolIdentifier={preschoolId}
        totalPages={1} // Replace with real pagination info if you add it later
        currentPage={1}
      />
    </div>
  );
}
