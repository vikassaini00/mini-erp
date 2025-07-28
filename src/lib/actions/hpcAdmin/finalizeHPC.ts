//src/lib/actions/hpcAdmin/finalizeHPC.ts
"use server";

import { createClient } from "@/lib/supabase/component";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getStudentHpcProfileDataByTerm } from "./getStudentHPCData";
import type { FinalizeHPCFormState } from "@/lib/types/hpcTypes";
// Schema for finalizing HPC summary
const HPCSummaryAdminFinalizeSchema = z.object({
  class_id: z.string().uuid("Class ID is required for summary context."),
  overall_teacher_summary: z
    .string()
    .max(2000)
    .optional()
    .nullable()
    .transform((val) => (val === "" ? null : val)),
  overall_strengths: z
    .string()
    .max(1000)
    .optional()
    .nullable()
    .transform((val) => (val === "" ? null : val)),
  overall_areas_for_development: z
    .string()
    .max(1000)
    .optional()
    .nullable()
    .transform((val) => (val === "" ? null : val)),
});

// Type for the updated HPC response
export type FinalizeHPCActionResult = {
  success: boolean;
  message?: string;
  updatedHPCData?: Awaited<ReturnType<typeof getStudentHpcProfileDataByTerm>>;
};

/**
 * Finalizes and publishes the HPC summary for a student in a given term.
 */
export async function finalizeAndPublishHPCAction(
  prevState: FinalizeHPCFormState, // The hook requires this `prevState` argument
  formData: FormData,
): Promise<FinalizeHPCFormState> {
  const supabase = await createClient();
  const rawData = Object.fromEntries(formData.entries());
  

  // We need these IDs from the form data to perform the action
  const preschoolId = formData.get('preschoolId') as string;
  const studentId = formData.get('studentId') as string;
  const academicTermId = formData.get('academicTermId') as string;
  const adminStaffId = formData.get('adminStaffId') as string;
  
  // Validate the main form fields
  const validatedFields = HPCSummaryAdminFinalizeSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Validation failed. Please check the fields.",
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  const { class_id, overall_teacher_summary, overall_strengths, overall_areas_for_development } = validatedFields.data;

  try {
    const { error } = await supabase
      .from('student_hpc_summary')
      .upsert({
        preschool_id: preschoolId,
        student_id: studentId,
        academic_term_id: academicTermId,
        class_id: class_id,
        teacher_comments: overall_teacher_summary,
        overall_strengths: overall_strengths,
        areas_for_development: overall_areas_for_development,
        status: 'Published' as const,
        generated_by_staff_id: adminStaffId,
        generated_on: new Date().toISOString(),
      }, { onConflict: 'preschool_id, student_id, academic_term_id' });

    if (error) throw error;

    revalidatePath(`/${preschoolId}/admin/students/${studentId}/profile`);
    revalidatePath(`/${preschoolId}/admin/students/${studentId}/hpc`);
    
    // Return a simple success state. The client can then refetch data if needed.
    return { 
      success: true, 
      message: "HPC has been successfully published." 
    };

  } catch (error) {
    console.error("[HPC_ADMIN_ACTION] Error during finalizeAndPublishHPCAction:", error);
    const errorMessage = error instanceof Error ? error.message : "An unknown database error occurred.";
    return { success: false, message: errorMessage };
  }
}