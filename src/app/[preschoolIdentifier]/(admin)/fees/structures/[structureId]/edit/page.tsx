// src/app/[preschoolIdentifier]/(admin)/fees/structures/[structureId]/edit/page.tsx
import FeeStructureForm from "@/components/admin/fees/FeeStructureForm";
import { fetchFormDataForFeeStructure } from "@/lib/actions/fees/shared/fetch-form-data";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import { fetchFeeStructureForEditAction } from "@/lib/actions/fees/fee-structures/fetch-for-edit"; 
// Dummy metadata
export async function generateMetadata({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string; structureId: string }>;
}): Promise<Metadata> {
  const { structureId } = await params;
  return { title: `Edit Fee Structure: ${structureId}` };
}

export default async function EditFeeStructurePage({
  params,
}: {
  // Use the Promise<...> type as required by your build environment
  params: Promise<{ preschoolIdentifier: string; structureId: string }>;
}) {
  const { preschoolIdentifier, structureId } = await params;

  // FIX 2: Call the real action instead of the dummy one.
  // We can fetch both the form data and its dependencies at the same time.
  const [initialData, formDataDeps] = await Promise.all([
    fetchFeeStructureForEditAction(structureId),
    fetchFormDataForFeeStructure(preschoolIdentifier)
  ]);

  // If the fee structure wasn't found, show a 404 page.
  if (!initialData) {
    return notFound();
  }

  return (
    <div className="space-y-4">
      <Link
        href={`/${preschoolIdentifier}/fees/structures`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-2"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Fee Structures List
      </Link>
      
      {/* Pass the real data to the form component */}
      <FeeStructureForm
        preschoolId={preschoolIdentifier}
        initialData={initialData}
        feeTypes={formDataDeps.feeTypes}
        classes={formDataDeps.classes}
        academicYears={formDataDeps.academicYears}
      />
    </div>
  );
}

