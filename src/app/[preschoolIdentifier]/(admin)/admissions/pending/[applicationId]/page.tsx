import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

// --- Import Server Actions ---
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import { fetchClassesForAdmissionFilter } from '@/lib/actions/admission';
import { getPendingApplicationDetails } from '@/lib/actions/admission/applications/pendingApplication';
// --- Import the new Client Component ---
import { ReviewApplicationClientForm } from './_components/review-application-form'; 

// Metadata remains the same
export const metadata: Metadata = {
  title: "Review Pending Application",
};

// This is the main Server Component for the page
// ✅ FIX: Removed the PageProps interface and typed the props directly in the function signature.
export default async function PendingApplicationDetailPage({
  params: promiseParams,
}: {
  params: Promise<{
    preschoolIdentifier: string;
    applicationId: string;
  }>;
}) {
  // Await the promise to get the resolved params object
  const params = await promiseParams;
  const { preschoolIdentifier, applicationId } = params;

  // --- Step 1: Data Fetching and Authorization ---
  // The rest of your logic remains unchanged as it was already correct.
  const [layoutData, applicationData, availableClasses] = await Promise.all([
    getSharedLayoutData(preschoolIdentifier),
    getPendingApplicationDetails(applicationId, preschoolIdentifier),
    fetchClassesForAdmissionFilter(preschoolIdentifier),
  ]);

  // Security checks
  if (!layoutData || !layoutData.preschool.id) {
    return notFound();
  }

  // Ensure the application exists and belongs to this school
  if (!applicationData || applicationData.preschool_id !== layoutData.preschool.id) {
    return notFound();
  }

  // --- Step 2: Render the Client Component with Fetched Data ---
  return (
    <div className="max-w-4xl mx-auto py-8">
      <ReviewApplicationClientForm
        initialData={applicationData}
        availableClasses={availableClasses || []}
        preschoolId={layoutData.preschool.id}
        preschoolIdentifier={preschoolIdentifier}
      />
    </div>
  );
}