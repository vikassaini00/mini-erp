"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// A SINGLE, UNIFIED ZOD SCHEMA for saving a vacancy
const saveVacancySchema = z.object({
  vacancyId: z.string().uuid().optional(), 
  preschoolId: z.string().uuid(),
  positionTitle: z.string().min(3, "Position title must be at least 3 characters."),
  employmentType: z.enum(["Full-time", "Part-time", "Temporary", "Contract"]),
  jobDescription: z.string().optional(),
  // ✅ THE FIX: Add .nullable() to match the form's behavior
  applicationDeadline: z.date().nullable().optional(),
  askForExperience: z.boolean(),
  askForPhilosophy: z.boolean(),
  askForFirstAid: z.boolean(),
  customQuestionText: z.string().optional(),
});

type SaveVacancyPayload = z.infer<typeof saveVacancySchema>;

/**
 * Creates OR updates a vacancy based on the presence of a vacancyId.
 */
export async function saveVacancyAction(
  payload: SaveVacancyPayload
): Promise<{
  success: boolean;
  error?: string;
  vacancyId?: string;
}> {
  const supabase = await createClient();
  const validated = saveVacancySchema.safeParse(payload);

  if (!validated.success) {
    // It's helpful to log the validation errors for debugging
    console.error("Vacancy validation failed:", validated.error.flatten().fieldErrors);
    return { success: false, error: "Invalid data provided. Please check the form." };
  }
  
  const { vacancyId, preschoolId, ...formData } = validated.data;
  
  const dataToSave = {
    preschool_id: preschoolId,
    position_title: formData.positionTitle,
    employment_type: formData.employmentType,
    job_description: formData.jobDescription,
    // The database can handle Date, null, or undefined correctly here
    application_deadline: formData.applicationDeadline,
    ask_for_experience: formData.askForExperience,
    ask_for_philosophy: formData.askForPhilosophy,
    ask_for_first_aid: formData.askForFirstAid,
    custom_question_text: formData.customQuestionText,
  };

  try {
    let newOrUpdatedVacancyId: string | undefined = vacancyId;

    if (vacancyId) {
      // --- UPDATE LOGIC ---
      const { error } = await supabase
        .from('recruitment_vacancies')
        .update(dataToSave)
        .eq('vacancy_id', vacancyId);

      if (error) throw error;
      revalidatePath(`/recruitment/vacancies/${vacancyId}`, 'page');

    } else {
      // --- CREATE LOGIC ---
      const { data: newVacancy, error } = await supabase
        .from('recruitment_vacancies')
        .insert({ ...dataToSave, status: 'Published', published_at: new Date().toISOString() })
        .select('vacancy_id')
        .single();
      
      if (error) throw error;
      if (!newVacancy) throw new Error("Could not retrieve new vacancy after creation.");
      newOrUpdatedVacancyId = newVacancy.vacancy_id;
    }

    revalidatePath(`/recruitment`, 'page');
    return { success: true, vacancyId: newOrUpdatedVacancyId };

  } catch (err) {
    const error = err as Error;
    console.error("Error saving vacancy:", error.message);
    return { success: false, error: error.message };
  }
}