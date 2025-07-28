// src/app/[preschoolId]/(admin)/fees/structures/page.tsx
import ManageFeeStructuresClientPage from "./client";
import type { FeeStructureListItem } from "./client";
// import { fetchFeeStructuresListAction } from "@/lib/actions/feeStructureActions";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";


export const metadata: Metadata = {
  title: "Manage Fee Structures",
};

async function getFeeStructuresPageData(preschoolId: string): Promise<{ initialStructures: FeeStructureListItem[]; totalCount: number }> {
  console.log("SERVER: Fetching fee structures for preschool:", preschoolId);
  // const { structures, totalCount } = await fetchFeeStructuresListAction(preschoolId, { /* filters, pagination */ });
  // return { initialStructures: structures || [], totalCount: totalCount || 0 };

  // Dummy Data
  const dummyStructures: FeeStructureListItem[] = [
    { fee_structure_id: "fs_1", name: "Nursery Annual Fees 2024-25", description: "Full year fees for Nursery students.", academic_year_name: "2024-2025", class_count: 2, item_count: 4, is_active: true, created_at: new Date().toISOString() },
    { fee_structure_id: "fs_2", name: "Playgroup Monthly Tuition", academic_year_name: "2024-2025", class_count: 3, item_count: 1, is_active: true, created_at: new Date().toISOString() },
    { fee_structure_id: "fs_3", name: "Summer Camp Special Fee", description: "One-time fee for summer camp activities.", class_count: 5, item_count: 2, is_active: false, created_at: new Date().toISOString() },
  ];
  return { initialStructures: dummyStructures, totalCount: dummyStructures.length };
}

export default async function ManageFeeStructuresServerPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;
  const data = await getFeeStructuresPageData(preschoolIdentifier);

  return (
    <div className="space-y-4">
      <Link
        href={`/${preschoolIdentifier}/fees`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Fees Dashboard
      </Link>
      <ManageFeeStructuresClientPage
        preschoolId={preschoolIdentifier}
        initialStructures={data.initialStructures}
        totalCount={data.totalCount}
      />
    </div>
  );
}
