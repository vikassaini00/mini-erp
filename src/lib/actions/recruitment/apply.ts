"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// ... (keep all your other existing functions and types) ...

// --- Action to APPLY for a vacancy ---

// ✅ STEP 1: Define a specific type for the action's state.
type ApplyFormState = {
  success: boolean;
  error?: string;
};

const applySchema = z.object({
  vacancyId: z.string().uuid(),
  preschoolId: z.string().uuid(),
  fullName: z.string().min(3, "Full name is required."),
  email: z.string().email("A valid email is required."),
  phoneNumber: z.string().min(10, "A valid phone number is required."),
  hasExperience: z.boolean().optional(),
  teachingPhilosophy: z.string().optional(),
  hasFirstAid: z.boolean().optional(),
  customQuestionAnswer: z.string().optional(),
});

/**
 * Handles a new application submission from the public form, including resume upload.
 * This action is designed to be called from a form using FormData.
 */
export async function applyForVacancyAction(
  // ✅ STEP 2: Use the specific type instead of `any`.
  prevState: ApplyFormState, 
  formData: FormData
): Promise<ApplyFormState> { // ✅ Also use the type for the return promise.
  
  const supabase = await createClient();

  const validatedFields = applySchema.safeParse({
    vacancyId: formData.get('vacancyId'),
    preschoolId: formData.get('preschoolId'),
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    phoneNumber: formData.get('phoneNumber'),
    hasExperience: formData.get('hasExperience') === 'true',
    teachingPhilosophy: formData.get('teachingPhilosophy'),
    hasFirstAid: formData.get('hasFirstAid') === 'true',
    customQuestionAnswer: formData.get('customQuestionAnswer'),
  });

  if (!validatedFields.success) {
    console.error("Application validation failed:", validatedFields.error.flatten().fieldErrors);
    return { success: false, error: "Invalid form data. Please check all fields and try again." };
  }
  
  const { vacancyId, preschoolId, ...applicantData } = validatedFields.data;

  const resumeFile = formData.get('resume') as File | null;
  let resumeUrl: string | null = null;

  if (!resumeFile || resumeFile.size === 0) {
    return { success: false, error: "A resume file is required." };
  }
  
  if (!['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(resumeFile.type)) {
      return { success: false, error: "Invalid file type. Please upload a PDF or Word document." };
  }

  try {
    const fileExt = resumeFile.name.split('.').pop();
    const filePath = `${vacancyId}/${applicantData.email}-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('resumes')
      .upload(filePath, resumeFile);

    if (uploadError) throw new Error(`Resume upload failed: ${uploadError.message}`);
    
    const { data: urlData } = supabase.storage.from('resumes').getPublicUrl(filePath);
    resumeUrl = urlData.publicUrl;

    const { error: dbError } = await supabase.from('recruitment_applicants').insert({
      vacancy_id: vacancyId,
      preschool_id: preschoolId,
      full_name: applicantData.fullName,
      email: applicantData.email,
      phone_number: applicantData.phoneNumber,
      resume_url: resumeUrl,
      has_experience: applicantData.hasExperience,
      teaching_philosophy: applicantData.teachingPhilosophy,
      has_first_aid: applicantData.hasFirstAid,
      custom_question_answer: applicantData.customQuestionAnswer,
      pipeline_stage: 'Applied',
    });

    if (dbError) {
      await supabase.storage.from('resumes').remove([filePath]);
      throw new Error(`Database insert failed: ${dbError.message}`);
    }

    revalidatePath(`/recruitment/vacancies/${vacancyId}`, 'page');

    return { success: true };

  } catch (err) {
    const error = err as Error;
    console.error("Error processing application:", error.message);
    return { success: false, error: "An unexpected error occurred. Please try again." };
  }
}