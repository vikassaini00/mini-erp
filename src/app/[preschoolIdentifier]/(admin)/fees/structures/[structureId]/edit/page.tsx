import { notFound } from "next/navigation";
import type { Metadata } from "next";

// ✅ Import the correct, centralized server actions
import { fetchFeeStructureForEdit } from "@/lib/actions/fees/fee-structures/fetch-for-edit"; // Corrected path
import { fetchFormDataForFeeStructure } from "@/lib/actions/fees/shared/fetch-form-data";

import FeeStructureForm from "@/components/admin/fees/FeeStructureForm";
import PageHeader from "@/components/admin/layout/PageHeader";

// --- Metadata (Corrected with async params) ---
export async function generateMetadata({
  params,
}: {
  // ✅ Correctly type params as a Promise
  params: Promise<{ structureId: string }>;
}): Promise<Metadata> {
  // ✅ Correctly await the params
  const { structureId } = await params;
  
  // Optional: Fetch the name for a dynamic title
  // const structure = await fetchFeeStructureForEdit(structureId);
  // const title = structure ? `Edit: ${structure.name}` : "Edit Fee Structure";
  
  return { title: `Edit Fee Structure` };
}

// --- Page Component (Corrected) ---
export default async function EditFeeStructurePage({
  params,
}: {
  // ✅ Correctly type params as a Promise
  params: Promise<{ preschoolIdentifier: string; structureId: string }>;
}) {
  // ✅ Correctly await the params to resolve them
  const { preschoolIdentifier, structureId } = await params;

  // Fetch the main form data and the dropdown data in parallel for performance
  const [initialData, formDataDeps] = await Promise.all([
    fetchFeeStructureForEdit(structureId),
    fetchFormDataForFeeStructure(preschoolIdentifier),
  ]);

  // If the fee structure could not be found, render a 404 page
  if (!initialData) {
    return notFound();
  }

  return (
    <div className="space-y-4">
      <PageHeader 
        title="Edit Fee Structure"
        description={`You are modifying the structure: ${initialData.name}`}
      />
      <div className="pt-4">
        <FeeStructureForm
          preschoolId={preschoolIdentifier}
          initialData={initialData}
          feeTypes={formDataDeps.feeTypes}
          classes={formDataDeps.classes}
          academicYears={formDataDeps.academicYears}
        />
      </div>
    </div>
  );
}