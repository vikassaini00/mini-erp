//src/"use server";
"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

// Zod schema for validating the payload
const updateStageSchema = z.object({
  applicantId: z.string().uuid(),
  vacancyId: z.string().uuid(),
  newStage: z.enum(['Applied', 'Shortlisted', 'Interview', 'Offer Sent', 'Hired', 'Rejected']),
});

/**
 * Updates the pipeline_stage for a specific applicant.
 */
export async function updateApplicantStageAction(
  payload: z.infer<typeof updateStageSchema>
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const validated = updateStageSchema.safeParse(payload);

  if (!validated.success) {
    console.error("Update stage validation failed:", validated.error.flatten().fieldErrors);
    return { success: false, error: "Invalid data provided." };
  }

  const { applicantId, vacancyId, newStage } = validated.data;

  try {
    const { error } = await supabase
      .from('recruitment_applicants')
      .update({ pipeline_stage: newStage })
      .eq('applicant_id', applicantId);

    if (error) throw error;

    // Revalidate the specific vacancy pipeline page to reflect the change
    revalidatePath(`/recruitment/vacancies/${vacancyId}`, 'page');

    return { success: true };
    
  } catch (err) {
    const error = err as Error;
    console.error("Error updating applicant stage:", error.message);
    return { success: false, error: "Failed to update applicant status." };
  }
}