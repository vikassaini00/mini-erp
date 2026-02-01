

export const dynamic = "force-dynamic"; // prevents build-time Supabase errors
import ManageFeeStructuresClientPage from "./client";
import type { FeeStructureListItem } from "./client";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Manage Fee Structures",
};

// Fetch fee structures from Supabase
async function getFeeStructuresPageData(
  preschoolId: string
): Promise<{ initialStructures: FeeStructureListItem[]; totalCount: number }> {
  console.log("🔍 [getFeeStructuresPageData] Called with preschoolId:", preschoolId);
  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from("fee_structures")
    .select(
      `
        fee_structure_id,
        name,
        description,
        created_at,
        is_active,
        academic_year:academic_year_id(year_name, start_date, end_date, is_current),
        fee_structure_items ( item_id ),
        fee_structure_class_map ( map_id )
      `,
      { count: "exact" }
    )
    .eq("preschool_id", preschoolId)
    .order("created_at", { ascending: false });

  console.log("📦 Raw Supabase response:", { data, error, count });

  if (error) {
    console.error("❌ Error fetching fee structures:", error.message);
    return { initialStructures: [], totalCount: 0 };
  }

  if (!data || data.length === 0) {
    console.warn("⚠️ No fee structures found for preschool:", preschoolId);
    return { initialStructures: [], totalCount: 0 };
  }

  const structures: FeeStructureListItem[] = data.map((row: any, index: number) => {
    console.log(`➡️ Mapping row #${index + 1}:`, row);

    return {
      fee_structure_id: row.fee_structure_id,
      name: row.name,
      description: row.description || "",
      academic_year_name: row.academic_year?.year_name || "N/A",
      class_count: row.fee_structure_class_map?.length || 0,
      item_count: row.fee_structure_items?.length || 0,
      is_active: row.is_active,
      created_at: row.created_at,
    };
  });

  console.log("✅ Final mapped structures:", structures);

  return {
    initialStructures: structures,
    totalCount: count || structures.length,
  };
}

export default async function ManageFeeStructuresServerPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;
  console.log("🚀 [ServerPage] Rendering for preschool:", preschoolIdentifier);

  const data = await getFeeStructuresPageData(preschoolIdentifier);

  console.log("📊 Data passed to client component:", data);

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
