"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

/**
 * Type definition for the state object used by the `useActionState` hook
 * on the client-side application form.
 */
type ApplyFormState = {
  success: boolean;
  error?: string;
};

/**
 * Zod schema for validating the incoming form data.
 * This ensures all required text fields are present and correctly formatted.
 */
const applySchema = z.object({
  vacancyId: z.string().uuid(),
  preschoolId: z.string().uuid(),
  fullName: z.string().min(3, "Full name is required."),
  email: z.string().email("A valid email is required."),
  phoneNumber: z.string().min(10, "A valid phone number is required."),
  hasExperience: z.boolean().optional(),
  teachingPhilosophy: z.string().nullable().optional(), 
  hasFirstAid: z.boolean().optional(),
  customQuestionAnswer: z.string().nullable().optional(), 
});

/**
 * Handles a new application submission from the public form. This includes:
 * 1. Validating the text-based form data.
 * 2. Uploading the attached resume file to Supabase Storage.
 * 3. Inserting the complete application record into the database.
 * 4. Revalidating the path so admins see the new applicant immediately.
 * 
 * @param prevState - The previous state from the `useActionState` hook.
 * @param formData - The FormData object submitted by the form.
 * @returns A state object indicating success or failure.
 */
export async function applyForVacancyAction(
  prevState: ApplyFormState, 
  formData: FormData
): Promise<ApplyFormState> {
  
  const supabase = await createClient();

  // 1. Extract and validate text fields from FormData
  const validatedFields = applySchema.safeParse({
    vacancyId: formData.get('vacancyId'),
    preschoolId: formData.get('preschoolId'),
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    phoneNumber: formData.get('phoneNumber'),
    // Convert form string 'true'/'false' to a proper boolean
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

  // 2. Handle Resume File Upload
  const resumeFile = formData.get('resume') as File | null;
  let filePath: string | null = null; // To keep track of the file for potential cleanup

  if (!resumeFile || resumeFile.size === 0) {
    return { success: false, error: "A resume file is required." };
  }
  
  // Basic security check for file type
  if (!['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(resumeFile.type)) {
      return { success: false, error: "Invalid file type. Please upload a PDF or Word document." };
  }

  try {
    const fileExt = resumeFile.name.split('.').pop();
    // Create a unique path for the file to avoid naming conflicts
    filePath = `${vacancyId}/${applicantData.email}-${Date.now()}.${fileExt}`;

    // Upload to your 'resumes' bucket (ensure this bucket exists and is public)
    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, resumeFile);

    if (uploadError) {
      throw new Error(`Resume upload failed: ${uploadError.message}`);
    }
    
    // Get the public URL of the uploaded file
    const { data: urlData } = supabase.storage.from('documents').getPublicUrl(filePath);
    const resumeUrl = urlData.publicUrl;

    // 3. Save the complete application to the database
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
      pipeline_stage: 'Applied', // Set the initial stage for the Kanban board
    });

    if (dbError) {
      // If the database insert fails, try to remove the orphaned file from storage
      if (filePath) {
        await supabase.storage.from('documents').remove([filePath]);
      }
      throw new Error(`Database insert failed: ${dbError.message}`);
    }

    // This revalidation will ensure the admin sees the new applicant on the pipeline page.
    revalidatePath(`/recruitment/vacancies/${vacancyId}`, 'page');

    return { success: true };

  } catch (err) {
    const error = err as Error;
    console.error("Error processing application:", error.message);
    // Return a user-friendly error message
    return { success: false, error: "An unexpected error occurred. Please try again." };
  }
}