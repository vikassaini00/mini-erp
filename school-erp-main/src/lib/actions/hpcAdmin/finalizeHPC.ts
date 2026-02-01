//src/lib/actions/hpcAdmin/finalizeHPC.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FinalizeHPCFormState } from "@/lib/types/hpcTypes";

// ✅ THIS IS THE FIX: The Zod schema MUST include all fields
// that you expect to receive from the form, especially the required IDs.
const HPCSummaryAdminFinalizeSchema = z.object({
  // Add all the hidden fields from your form here
  preschoolId: z.string().uuid("Required"),
  studentId: z.string().uuid("Required"),
  academicTermId: z.string().uuid("Required"),
  // You might also need classId and adminStaffId depending on your logic
  classId: z.string().uuid("Required"),
  adminStaffId: z.string().uuid("Required"),
  
  // The summary fields are optional
  overall_teacher_summary: z.string().max(2000).optional().nullable(),
  overall_strengths: z.string().max(1000).optional().nullable(),
  overall_areas_for_development: z.string().max(1000).optional().nullable(),
});

export async function finalizeAndPublishHPCAction(
  prevState: FinalizeHPCFormState,
  formData: FormData,
): Promise<FinalizeHPCFormState> {
  const supabase = await createClient();
  const rawData = Object.fromEntries(formData.entries());

  // Now, we validate the entire object at once.
  const validatedFields = HPCSummaryAdminFinalizeSchema.safeParse(rawData);

  // If validation fails, Zod will now correctly report which ID is missing.
  if (!validatedFields.success) {
    console.error("Zod validation failed:", validatedFields.error.flatten().fieldErrors);
    return {
      success: false,
      message: "Validation failed. Please check the fields.",
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  // ✅ All data now comes from the validated object. This is much safer.
  const {
    preschoolId,
    studentId,
    academicTermId,
    overall_teacher_summary,
    overall_strengths,
    overall_areas_for_development
  } = validatedFields.data;

  try {
    const { error } = await supabase
      .from('hpc_reports')
      .upsert({
        preschool_id: preschoolId,
        student_id: studentId,
        term_id: academicTermId,
        teacher_summary: overall_teacher_summary,
        strengths: overall_strengths,
        areas_for_development: overall_areas_for_development,
        status: 'Published' as const,
        published_at: new Date().toISOString(),
      }, { onConflict: 'student_id, term_id' });

    if (error) throw error;

    revalidatePath(`/${preschoolId}/admin/students/${studentId}/hpc`);
    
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