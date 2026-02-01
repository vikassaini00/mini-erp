"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { HpcReport } from "@/lib/types/hpcTypes";

// Zod schema for validating the form data. No changes needed here.
const HpcSummarySchema = z.object({
  preschoolId: z.string().uuid("Invalid Preschool ID format."),
  studentId: z.string().uuid("Invalid Student ID format."),
  academicTermId: z.string().uuid("Invalid Academic Term ID format."),
  status: z.enum(['Draft', 'Published'], { message: "Invalid status value." }),
  overall_teacher_summary: z.string().max(2000, "Summary cannot exceed 2000 characters.").optional().nullable(),
  overall_strengths: z.string().max(1000, "Strengths cannot exceed 1000 characters.").optional().nullable(),
  overall_areas_for_development: z.string().max(1000, "Areas for development cannot exceed 1000 characters.").optional().nullable(),
});

// Define a type for the successful return state of our action
type SuccessState = {
  success: true;
  message: string;
  data: HpcReport; // It will return the full, updated summary object
};

type ErrorState = {
  success: false;
  message: string;
  data: null;
};

/**
 * Server action to create or update an HPC summary report.
 * Upon success, it returns the complete, updated record.
 */
export async function updateHPCSummaryAction(
  prevState: any,
  formData: FormData,
): Promise<SuccessState | ErrorState> {
  const supabase = await createClient();
  const rawData = Object.fromEntries(formData.entries());

  const validatedFields = HpcSummarySchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { success: false, message: "Validation failed.", data: null };
  }

  const {
    preschoolId, studentId, academicTermId, status,
    overall_teacher_summary, overall_strengths, overall_areas_for_development,
  } = validatedFields.data;

  const upsertData = {
    preschool_id: preschoolId,
    student_id: studentId,
    term_id: academicTermId,
    teacher_summary: overall_teacher_summary,
    strengths: overall_strengths,
    areas_for_development: overall_areas_for_development,
    status: status,
    published_at: status === 'Published' ? new Date().toISOString() : undefined,
  };

  try {
    // ✅ THIS IS THE KEY CHANGE:
    // Add `.select().single()` to get the updated row back from the database.
    const { data: updatedRecord, error } = await supabase
      .from('hpc_reports')
      .upsert(upsertData, { onConflict: 'student_id, term_id' })
      .select()
      .single();

    if (error) throw error;
    if (!updatedRecord) throw new Error("Failed to retrieve the updated summary record after saving.");

    revalidatePath(`/${preschoolId}/teacher/class/[classId]/assessments`, 'page');
    revalidatePath(`/${preschoolId}/admin/students/${studentId}/profile`);

    const message = status === 'Published' ? "HPC Published." : "Draft saved.";
    // ✅ Return the full record in the `data` field on success
    return { success: true, message, data: updatedRecord };

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Database error.";
    return { success: false, message: errorMessage, data: null };
  }
}