"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// This is the single, unified schema that handles both cases
const saveVacancySchema = z.object({
  vacancyId: z.string().uuid().optional(), // ✅ Correctly optional
  preschoolId: z.string().uuid(),
  positionTitle: z.string().min(3, "Position title must be at least 3 characters."),
  employmentType: z.enum(["Full-time", "Part-time", "Temporary", "Contract"]),
  jobDescription: z.string().optional(),
  applicationDeadline: z.date().nullable().optional(), // Correctly nullable
  askForExperience: z.boolean(),
  askForPhilosophy: z.boolean(),
  askForFirstAid: z.boolean(),
  customQuestionText: z.string().optional(),
});

type SaveVacancyPayload = z.infer<typeof saveVacancySchema>;

export async function saveVacancyAction(
  payload: SaveVacancyPayload
): Promise<{ success: boolean; error?: string; vacancyId?: string; }> {
  const supabase = await createClient();
  const validated = saveVacancySchema.safeParse(payload);

  if (!validated.success) {
    return { success: false, error: "Invalid data provided." };
  }
  
  const { vacancyId, preschoolId, ...formData } = validated.data;
  
  const dataToSave = {
    preschool_id: preschoolId,
    position_title: formData.positionTitle,
    employment_type: formData.employmentType,
    job_description: formData.jobDescription,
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
      const { error } = await supabase.from('recruitment_vacancies').update(dataToSave).eq('vacancy_id', vacancyId);
      if (error) throw error;
      revalidatePath(`/recruitment/vacancies/${vacancyId}`, 'page');
    } else {
      // --- CREATE LOGIC ---
      const { data: newVacancy, error } = await supabase.from('recruitment_vacancies').insert({ ...dataToSave, status: 'Published', published_at: new Date().toISOString() }).select('vacancy_id').single();
      if (error) throw error;
      if (!newVacancy) throw new Error("Could not retrieve new vacancy.");
      newOrUpdatedVacancyId = newVacancy.vacancy_id;
    }

    revalidatePath(`/recruitment`, 'page');
    return { success: true, vacancyId: newOrUpdatedVacancyId };
  } catch (err) {
    const error = err as Error;
    return { success: false, error: error.message };
  }
}