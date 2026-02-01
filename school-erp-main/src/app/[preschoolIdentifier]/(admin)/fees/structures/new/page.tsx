// src/app/[preschoolIdentifier]/(admin)/fees/structures/new/page.tsx
import FeeStructureForm from "@/components/admin/fees/FeeStructureForm";
import { fetchFormDataForFeeStructure } from "@/lib/actions/fees/shared/fetch-form-data";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "New Fee Structure",
};

export default async function NewFeeStructurePage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  const formDataDeps = await fetchFormDataForFeeStructure(preschoolIdentifier);

  return (
    <div className="space-y-4">
      <Link
        href={`/${preschoolIdentifier}/fees/structures`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-2"
      >
        <ChevronLeft className="mr-1 h-4 w-4" />
        Back to Fee Structures List
      </Link>
      <FeeStructureForm
        preschoolId={preschoolIdentifier}
        feeTypes={formDataDeps.feeTypes}
        classes={formDataDeps.classes}
        academicYears={formDataDeps.academicYears}
      />
    </div>
  );
}
