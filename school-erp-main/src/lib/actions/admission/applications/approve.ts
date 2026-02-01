// src/lib/actions/admission/applications/approve.ts
"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function approvePublicApplication(
  applicationId: string,
  preschoolId: string
): Promise<{ success: boolean; message: string; admissionId?: string }> {
  const supabase = await createClient();

  const { data: newAdmissionId, error } = await supabase.rpc('approve_application_v2', {
    p_application_id: applicationId
  });

  if (error) {
    console.error("Error in approve_application_v2 RPC:", error);
    return { success: false, message: `Failed to approve application: ${error.message}` };
  }

  revalidatePath(`/${preschoolId}/admissions`);
  return { 
    success: true, 
    message: "Application approved and moved to admissions.",
    admissionId: newAdmissionId
  };
}