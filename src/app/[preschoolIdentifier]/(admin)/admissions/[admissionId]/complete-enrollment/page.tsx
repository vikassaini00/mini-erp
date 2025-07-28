import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import { EnrollmentCompletionForm } from "./client"; // The new client form component

// This helper function is perfect, no changes needed here.
async function getEnrollmentFormData(preschoolId: string) {
  const supabase = await createClient();
  const [classesRes, feeStructuresRes, transportRoutesRes, requiredDocsRes] = await Promise.all([
      supabase.from('class').select('class_id, name').eq('preschool_id', preschoolId).eq('is_active', true).order('name'),
      supabase.from('fee_structures').select('fee_structure_id, name').eq('preschool_id', preschoolId).eq('is_active', true).order('name'),
      supabase.from('transport_routes').select('route_id, route_name, stops:transport_stops(*)').eq('preschool_id', preschoolId).eq('is_active', true),
      supabase.from('required_documents').select('doc_type_id, name, is_mandatory').eq('preschool_id', preschoolId).order('name')
  ]);
  return {
      availableClasses: classesRes.data || [],
      availableFeeStructures: feeStructuresRes.data || [],
      availableTransportRoutes: transportRoutesRes.data || [],
      requiredDocuments: requiredDocsRes.data || [],
  };
}

// ✅ FIX: Change the component signature to use Promises to match your other pages.
export default async function CompleteEnrollmentPage({
  params: promiseParams, // Rename the prop to indicate it's a promise
}: {
  params: Promise<{
    preschoolIdentifier: string;
    admissionId: string;
  }>;
}) {
  // ✅ Await the promise to get the actual params object.
  const params = await promiseParams;

  const layoutData = await getSharedLayoutData(params.preschoolIdentifier);
  if (!layoutData) notFound();
  
  const supabase = await createClient();
  const { data: initialAdmissionData } = await supabase.from('admission').select('*').eq('admission_id', params.admissionId).single();
  if (!initialAdmissionData || initialAdmissionData.application_status !== 'Approved') {
    // Only allow this page for "Approved" applications
    notFound();
  }

  const formData = await getEnrollmentFormData(layoutData.preschool.id);
  
  return (
    <div className="space-y-6 max-w-5xl mx-auto py-8">
       <Link href={`/${params.preschoolIdentifier}/admissions/${params.admissionId}`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
        <ChevronLeft className="mr-1 h-4 w-4"/> Back to Application
      </Link>
      <EnrollmentCompletionForm
        preschoolId={layoutData.preschool.id}
        initialData={initialAdmissionData}
        formData={formData}
      />
    </div>
  );
}