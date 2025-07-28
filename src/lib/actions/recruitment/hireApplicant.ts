//src/lib/actions/recruitment/hireApplicant.ts

"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const updateVacancySchema = z.object({
  vacancyId: z.string().uuid(),
  positionTitle: z.string().min(3, "Position title must be at least 3 characters."),
  employmentType: z.enum(["Full-time", "Part-time", "Temporary", "Contract"]),
  jobDescription: z.string().optional(),
  applicationDeadline: z.date().optional().nullable(), // Allow clearing the date
  askForExperience: z.boolean().default(false),
  askForPhilosophy: z.boolean().default(false),
  askForFirstAid: z.boolean().default(false),
  customQuestionText: z.string().optional(),
});

/**
 * Updates an existing vacancy's details.
 */
export async function updateVacancyAction(
  payload: z.infer<typeof updateVacancySchema>
): Promise<{
  success: boolean;
  error?: string;
}> {
  const supabase = await createClient();
  const validated = updateVacancySchema.safeParse(payload);

  if (!validated.success) {
    return { success: false, error: "Invalid data provided." };
  }
  
  const { vacancyId, ...updateData } = validated.data;

  try {
    const { error } = await supabase
      .from('recruitment_vacancies')
      .update({
        position_title: updateData.positionTitle,
        employment_type: updateData.employmentType,
        job_description: updateData.jobDescription,
        application_deadline: updateData.applicationDeadline ? updateData.applicationDeadline.toISOString() : null,
        ask_for_experience: updateData.askForExperience,
        ask_for_philosophy: updateData.askForPhilosophy,
        ask_for_first_aid: updateData.askForFirstAid,
        custom_question_text: updateData.customQuestionText,
      })
      .eq('vacancy_id', vacancyId);

    if (error) throw error;

    // Revalidate the vacancy detail page and the main dashboard
    revalidatePath(`/recruitment/vacancies/${vacancyId}`, 'page');
    revalidatePath(`/recruitment`, 'page');

    return { success: true };

  } catch (err) {
    const error = err as Error;
    console.error("Error updating vacancy:", error.message);
    return { success: false, error: error.message };
  }
}
export async function hireApplicantAction(
  applicantId: string
): Promise<{
  success: boolean;
  error?: string;
  newStaffId?: string;
}> {
  const supabase = await createClient();

  try {
    // 1. Fetch the applicant's full data to ensure they exist and aren't already hired
    const { data: applicant, error: fetchError } = await supabase
      .from('recruitment_applicants')
      .select('*')
      .eq('applicant_id', applicantId)
      .single();
    
    if (fetchError || !applicant) {
      throw new Error("Applicant not found or could not be retrieved.");
    }

    if (applicant.hired_staff_id) {
      return { success: false, error: "This applicant has already been hired." };
    }

    // 2. Prepare the data for the new staff record
    const nameParts = applicant.full_name.trim().split(' ');
    const firstName = nameParts[0] || 'Unknown';
    const lastName = nameParts.slice(1).join(' ') || firstName;

    // 3. INSERT the new record into the main 'staff' table
    const { data: newStaff, error: insertError } = await supabase
      .from('staff')
      .insert({
        preschool_id: applicant.preschool_id,
        first_name: firstName,
        last_name: lastName,
        email: applicant.email,
        personal_email: applicant.email,
        phone_number: applicant.phone_number,
        date_of_joining: new Date().toISOString(),
        is_active: true,
        // IMPORTANT: Set a sensible default role. You might want to get this from the vacancy later.
        role: 'teacher', 
      })
      .select('staff_id')
      .single();

    if (insertError) {
        if (insertError.code === '23505') { // PostgreSQL unique violation error code
            return { success: false, error: `A staff member with the email "${applicant.email}" already exists.` };
        }
        throw new Error(`Failed to create staff record: ${insertError.message}`);
    }
    if (!newStaff) throw new Error("Could not retrieve new staff ID after creation.");

    // 4. UPDATE the applicant record to link it to the new staff ID and set stage to 'Hired'
    const { error: updateError } = await supabase
      .from('recruitment_applicants')
      .update({
        pipeline_stage: 'Hired',
        hired_staff_id: newStaff.staff_id,
      })
      .eq('applicant_id', applicantId);

    if (updateError) {
      console.error(`CRITICAL: Staff record ${newStaff.staff_id} was created, but failed to link back to applicant ${applicantId}.`);
      throw new Error(`Failed to update applicant record: ${updateError.message}`);
    }

    // Revalidate relevant paths to update staff lists and dashboards
    revalidatePath(`/`, 'layout');

    return { success: true, newStaffId: newStaff.staff_id };

  } catch (err) {
    const error = err as Error;
    console.error("Error in hireApplicantAction:", error.message);
    return { success: false, error: "An unexpected error occurred during the hiring process." };
  }
}