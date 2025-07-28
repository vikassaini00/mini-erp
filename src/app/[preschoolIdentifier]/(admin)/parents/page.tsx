// File: src/app/[preschoolIdentifier]/(admin)/parents/page.tsx

import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import ManageParentsClientPage from "./client";
import { fetchParentsListAction } from "@/lib/actions/parentActions";
import { getPreschoolDetailsByIdentifier } from "@/lib/actions/adminDashboardActions";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import type { ParentListItem } from "@/lib/types/parentTypes";

// This is a helper function to keep the main component cleaner
async function getParentsPageData(
  actualPreschoolUUID: string,
  searchParams: { query?: string; status?: string; page?: string }
): Promise<{
  initialParents: ParentListItem[];
  totalCount: number;
  fetchError?: string;
}> {
  const page = Number(searchParams.page) || 1;
  const { parents: parentsFromAction, totalCount, error } =
    await fetchParentsListAction({
      preschoolId: actualPreschoolUUID,
      query: searchParams.query,
      status: searchParams.status as "active" | "inactive" | "all" | undefined,
      page,
      limit: 15,
    });

  if (error || !parentsFromAction) {
    return {
      initialParents: [],
      totalCount: 0,
      fetchError: error || "An unknown error occurred while fetching parents.",
    };
  }

  // Map the raw data to the clean ParentListItem type
  const formattedParents: ParentListItem[] = parentsFromAction.map(
    (p) => ({
      parent_id: p.parent_id,
      name: `${p.first_name || ""} ${p.last_name || ""}`.trim(),
      email: p.email ?? null,
      phone_number: p.phone_number ?? "N/A",
      is_active: p.is_active, 
      // ✅ FIX: Use .join() to convert the array of names into a single string.
      children_names: (p.children || []).join(", "),
    })
  );

  return {
    initialParents: formattedParents,
    totalCount: totalCount || 0,
    fetchError: undefined,
  };
}


// ✅ This is the corrected page component signature for Next.js 15+
export default async function ManageParentsServerPage({
  params,
  searchParams,
}: {
  // Type the props as Promises
  params: Promise<{ preschoolIdentifier: string }>;
  searchParams: Promise<{
    query?: string;
    status?: string;
    page?: string;
  }>;
}) {
  // ✅ Await the props to get their resolved values
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const preschool = await getPreschoolDetailsByIdentifier(resolvedParams.preschoolIdentifier);
  if (!preschool) {
    notFound();
  }

  const data = await getParentsPageData(preschool.id, resolvedSearchParams);

  if (data.fetchError) {
    return (
      <div className="space-y-4 p-4 md:p-6">
        <Link
          href={`/${resolvedParams.preschoolIdentifier}/admin-dashboard`}
          className="inline-flex items-center text-sm"
        >
          <ChevronLeft className="mr-1 h-4 w-4" /> Back to Dashboard
        </Link>
        <Card className="border-destructive bg-destructive/10">
          <CardHeader>
            <CardTitle className="text-destructive">Error Loading Parents</CardTitle>
            <CardDescription className="text-destructive/80">
              {data.fetchError}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Link
        href={`/${resolvedParams.preschoolIdentifier}/admin/admin-dashboard`}
        className="inline-flex items-center text-sm"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Admin Dashboard
      </Link>
      <ManageParentsClientPage
        preschoolId={preschool.id}
        initialParents={data.initialParents}
        totalCount={data.totalCount}
      />
    </div>
  );
}