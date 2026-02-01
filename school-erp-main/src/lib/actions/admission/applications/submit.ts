//src/lib/actions/admission/applications/submit.ts
"use server";
import { createClient } from "@/lib/supabase/server";
import type { AdmissionApplicationInsert } from "@/lib/types/admissionTypes";

export async function submitAdmissionApplication(
  preschoolId: string,
  data: AdmissionApplicationInsert
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("applications")
    .insert([{ ...data, preschool_id: preschoolId }]);

  if (error) {
    console.error("Error submitting application:", error.message);
    return { success: false, message: "Submission failed." };
  }

  return { success: true, message: "Application submitted successfully." };
}
