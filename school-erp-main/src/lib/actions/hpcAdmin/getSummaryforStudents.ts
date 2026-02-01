// src/lib/actions/hpcAdmin/getSummaryforStudents.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { HpcReport } from "@/lib/types/hpcTypes";

// ============================================================================
// GETTER ACTION: Fetches the summary data for a student/term
// ============================================================================

/**
 * ✅ ADDED: Fetches a single HPC summary report for a given student and term.
 * @returns An HpcReport object or null if not found.
 */
export async function getHpcSummaryForStudentTerm(
  preschoolId: string,
  studentId: string,
  termId: string
): Promise<HpcReport | null> {
  // We don't need a try/catch here for a simple getter,
  // as the calling server component can handle the null return.
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('hpc_reports')
    .select('*')
    .eq('preschool_id', preschoolId)
    .eq('student_id', studentId)
    .eq('term_id', termId)
    .maybeSingle(); // Use maybeSingle() as it's okay for a report not to exist yet.

  if (error) {
    console.error("Error fetching HPC summary:", error);
    return null;
  }

  return data;
}


// ============================================================================
// UPDATE ACTION: Saves/Updates the summary data
// ============================================================================

const HpcSummarySchema = z.object({
  preschoolId: z.string().uuid("Invalid Preschool ID format."),
  studentId: z.string().uuid("Invalid Student ID format."),
  academicTermId: z.string().uuid("Invalid Academic Term ID format."),
  status: z.enum(['Draft', 'Published'], { message: "Invalid status value."}),
  overall_teacher_summary: z.string().max(2000).optional().nullable(),
  overall_strengths: z.string().max(1000).optional().nullable(),
  overall_areas_for_development: z.string().max(1000).optional().nullable(),
});

/**
 * Server action to create or update an HPC summary report (e.g., save a draft).
 */
export async function updateHPCSummaryAction(
  prevState: any,
  formData: FormData,
) {
  const supabase = await createClient();
  const rawData = Object.fromEntries(formData.entries());

  const validatedFields = HpcSummarySchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { success: false, message: "Validation failed." };
  }

  const {
    preschoolId,
    studentId,
    academicTermId,
    status,
    overall_teacher_summary,
    overall_strengths,
    overall_areas_for_development,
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
    const { error } = await supabase
      .from('hpc_reports')
      .upsert(upsertData, { onConflict: 'student_id, term_id' });

    if (error) throw error;

    // Revalidate the page to show the new data
    revalidatePath(`/${preschoolId}/teacher/class/[classId]/assessments`, 'page');
    revalidatePath(`/${preschoolId}/admin/students/${studentId}/profile`);

    const message = status === 'Published' ? "HPC Published." : "Draft saved.";
    return { success: true, message };

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Database error.";
    return { success: false, message: errorMessage };
  }
}

// ... add other hpc actions like getHpcStructure etc. here