// Corrected: src/app/[preschoolIdentifier]/(admin)/fees/dues/page.tsx

import { notFound } from "next/navigation";
import type { Metadata } from "next";

// Core imports
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { getFeeDuesForAdminList } from "@/lib/actions/fees/shared/fetch-admin-dashboard"; 
import { fetchClassesForFilterAction } from "@/lib/actions/studentActions";
import FeeDuesClientPage from "./client";
import PageHeader from "@/components/admin/layout/PageHeader";

// Define the shape of the search params
interface PageSearchParams {
  page?: string;
  query?: string;
  classId?: string;
  status?: string;
}

export const metadata: Metadata = {
  title: "Fee Dues",
};

export default async function ManageFeeDuesServerPage({
  params,
  searchParams,
}: {
  // The props are now correctly typed as Promises
  params: Promise<{ preschoolIdentifier: string }>;
  searchParams: Promise<PageSearchParams>;
}) {
  // ✅ THE OFFICIAL FIX IS HERE:
  // We must await the props before we can access their properties.
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const preschoolIdentifier = resolvedParams.preschoolIdentifier;

  // --- Step 1: Authorization ---
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData?.preschool || layoutData.role !== "admin") {
    return notFound();
  }

  const preschoolId = layoutData.preschool.id;
  const currentPage = Number(resolvedSearchParams.page) || 1;
  
  // --- Step 2: Fetch paginated and filtered data ---
  const [feeData, availableClasses] = await Promise.all([
    getFeeDuesForAdminList({
      preschoolId,
      page: currentPage,
      limit: 10,
      query: resolvedSearchParams.query,
      classId: resolvedSearchParams.classId,
      status: resolvedSearchParams.status,
    }),
    fetchClassesForFilterAction(preschoolId),
  ]);

  // --- Step 3: Render the page ---
  return (
    <div className="space-y-4">
      <div className="pt-4">
        <FeeDuesClientPage
          preschoolId={preschoolId}
          dues={feeData.dues}
          totalCount={feeData.totalCount}
          availableClasses={availableClasses}
          // Pass the resolved, plain object to the client component
          currentFilters={resolvedSearchParams}
        />
      </div>
    </div>
  );
}