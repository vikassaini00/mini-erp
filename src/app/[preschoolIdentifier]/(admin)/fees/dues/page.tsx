import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getAdminFeeDues } from "@/lib/actions/fees/dues/getAdminFeeDues"; 
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { fetchClassesForFilterAction } from "@/lib/actions/studentActions";

import ManageFeeDuesClientPage from "./client";
import type {  ClassFilterItem } from "@/lib/types/feeTypes";

export const metadata: Metadata = {
  title: "Student Fee Dues",
};

export default async function ManageFeeDuesServerPage({
  params: promiseParams,
  searchParams: promiseSearchParams,
}: {
  // ✅ FIX: BOTH `params` and `searchParams` must be wrapped in a Promise
  // to maintain consistency for the build tool.
  params: Promise<{ preschoolIdentifier: string }>;
  searchParams: Promise<{
    query?: string;
    classId?: string;
    status?: string;
    dueDateStart?: string;
    dueDateEnd?: string;
    page?: string;
  }>;
}) {
  // ✅ Await BOTH promises to get the resolved objects.
  const params = await promiseParams;
  const searchParams = await promiseSearchParams;
  const { preschoolIdentifier } = params;

  // --- Authorization & Preschool ID Fetching ---
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== 'admin') {
      notFound();
  }
  const preschoolId = layoutData.preschool.id;

  // --- Data Fetching ---
  // Note: We should pass searchParams to the fetch function to enable filtering.
  // For now, we'll assume it fetches all, as per the code.
  const [initialDues, classesForFilter] = await Promise.all([
    getAdminFeeDues(preschoolId), 
    fetchClassesForFilterAction(preschoolId),
  ]);

  const totalCount = initialDues.length;

  return (
    <div className="space-y-4">
      <ManageFeeDuesClientPage
        preschoolId={preschoolId} 
        initialDues={initialDues}
        availableClasses={classesForFilter as ClassFilterItem[]}
        totalCount={totalCount}
        currentFilters={{
          query: searchParams.query,
          classId: searchParams.classId,
          status: searchParams.status,
          dueDateStart: searchParams.dueDateStart,
          dueDateEnd: searchParams.dueDateEnd,
        }}
      />
    </div>
  );
}