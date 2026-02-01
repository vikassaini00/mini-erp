import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
// --- THE FIX ---
// Import the Supabase client helper designed for Server Components.
import { createClient } from "@/lib/supabase/server";
// --- END OF FIX ---
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import ManualAdmissionForm from "@/components/admin/admissions/ManualAdmissionForm";

export type RequiredDocType = {
  doc_type_id: string;
  name: string;
  is_mandatory: boolean;
};

// This function runs on the server and now uses the correct client.
async function getFormData(preschoolId: string) {
    const supabase = await createClient(); // This now correctly uses the server client
    const [classesRes, feeStructuresRes, requiredDocsRes] = await Promise.all([
        supabase.from('class').select('class_id, name').eq('preschool_id', preschoolId).eq('is_active', true),
        supabase.from('fee_structures').select('fee_structure_id, name').eq('preschool_id', preschoolId).eq('is_active', true),
        supabase.from('required_documents').select('doc_type_id, name, is_mandatory').eq('preschool_id', preschoolId).order('name')
    ]);

    return {
        availableClasses: classesRes.data || [],
        availableFeeStructures: feeStructuresRes.data || [],
        requiredDocuments: (requiredDocsRes.data as RequiredDocType[]) || []
    };
}

export default async function NewAdmissionPage({
  params,
}: {
  // In Server Components, `params` is a direct object, not a promise.
  params: Promise<{ preschoolIdentifier: string }>;
}) {

  const { preschoolIdentifier } = await params;
  
  // This now uses the correct server client and will work as expected.
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData) {
    notFound();
  }

  const formData = await getFormData(layoutData.preschool.id);

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-8">
      <Link href={`/${preschoolIdentifier}/admissions`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
        <ChevronLeft className="mr-1 h-4 w-4"/> Back to Applications
      </Link>
      <div className="border-b pb-4">
        <h1 className="text-3xl font-bold tracking-tight">New Manual Admission</h1>
        <p className="text-muted-foreground">Enter the details for the new applicant and upload required documents.</p>
      </div>
      <ManualAdmissionForm 
        preschoolId={layoutData.preschool.id}
        adminStaffId={layoutData.user.roleSpecificId}
        availableClasses={formData.availableClasses}
        availableFeeStructures={formData.availableFeeStructures}
        requiredDocuments={formData.requiredDocuments}
      />
    </div>
  );
}