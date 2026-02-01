//src/lib/actions/admission/shared/fetch-details.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import type { AdmissionApplicationDetails } from "@/lib/types/admissionTypes";

export async function fetchAdmissionApplicationDetails(
  preschoolId: string,
  admissionId: string
): Promise<AdmissionApplicationDetails | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("admission")
    .select(`*, class:target_class_id (name)`)
    .eq("preschool_id", preschoolId)
    .eq("admission_id", admissionId)
    .single();

  if (error || !data) {
    console.error("Error fetching admission details:", error);
    return null;
  }

  const applicationDetails: AdmissionApplicationDetails = {
    admission_id: data.admission_id,
    preschool_id: data.preschool_id,
    child_first_name: data.child_first_name,
    child_last_name: data.child_last_name,
    child_dob: data.child_dob,
    child_gender: data.child_gender,
    parent1_full_name: data.parent1_full_name,
    parent1_email: data.parent1_email,
    parent1_phone: data.parent1_phone,
    parent1_relationship: data.parent1_relationship,
    target_class_id: data.target_class_id,
    target_class_name: (data.class as { name: string } | null)?.name ?? "N/A",
    application_date: data.application_date,
    application_status: data.application_status,
    interview_date: data.interview_date,
    interview_notes: data.interview_notes,
    student_id: data.student_id,
    remarks: data.remarks, // <-- ADD THIS LINE
    // It's also a good idea to add any other required fields from AdmissionApplicationDetails
  };

  return applicationDetails;
}