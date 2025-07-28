"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export interface ApplicantNote {
  note_id: string;
  note_content: string;
  created_at: string;
}

const updateStageSchema = z.object({
  applicantId: z.string().uuid(),
  vacancyId: z.string().uuid(),
  newStage: z.enum(['Applied', 'Shortlisted', 'Interview', 'Offer Sent', 'Hired', 'Rejected']),
  // We need the preschoolId for revalidation, but it's not part of the core data
  // preschoolIdentifier: z.string() 
});


export async function updateApplicantStageAction(
  payload: z.infer<typeof updateStageSchema>
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const validated = updateStageSchema.safeParse(payload);

  if (!validated.success) {
    return { success: false, error: "Invalid data." };
  }

  const { applicantId, newStage } = validated.data;

  try {
    const { error } = await supabase
      .from('recruitment_applicants')
      .update({ pipeline_stage: newStage })
      .eq('applicant_id', applicantId);

    if (error) throw error;

    // A broad revalidation is okay here since this is an admin-only action
    revalidatePath(`/`, 'layout');

    return { success: true };
    
  } catch (err) {
    const error = err as Error;
    console.error("Error updating applicant stage:", error.message);
    return { success: false, error: error.message };
  }
}

const createNoteSchema = z.object({
  applicantId: z.string().uuid(),
  noteContent: z.string().min(3, "Note must be at least 3 characters."),
  // The author_user_id will be retrieved from the session on the server
});

export async function createApplicantNoteAction(
  payload: z.infer<typeof createNoteSchema>
): Promise<{
  success: boolean;
  error?: string;
  newNote?: ApplicantNote; // Return the new note to update the UI
}> {
  const supabase = await createClient();
  const validated = createNoteSchema.safeParse(payload);

  if (!validated.success) {
    return { success: false, error: "Invalid note data." };
  }

  const { applicantId, noteContent } = validated.data;

  try {
    // Get the current logged-in user's ID
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error("You must be logged in to add a note.");
    }

    const { data: insertedNote, error } = await supabase
      .from('recruitment_applicant_notes')
      .insert({
        applicant_id: applicantId,
        note_content: noteContent,
        author_user_id: user.id, // Set the author
      })
      .select('note_id, note_content, created_at')
      .single();

    if (error) throw error;
    
    // We don't need to revalidate path here, as we will update the client state directly

    return { success: true, newNote: insertedNote as ApplicantNote };

  } catch (err) {
    const error = err as Error;
    console.error("Error creating applicant note:", error.message);
    return { success: false, error: error.message };
  }
}

export interface ApplicantForPipeline {
  applicant_id: string;
  full_name: string;
  email: string;
  phone_number: string;
  resume_url: string | null;
  pipeline_stage: 'Applied' | 'Shortlisted' | 'Interview' | 'Offer Sent' | 'Hired' | 'Rejected';
  applied_at: string;
}

// Type for the vacancy details header
export interface VacancyDetails {
  vacancy_id: string;
  position_title: string;
  status: 'Draft' | 'Published' | 'Closed' | 'Archived';
  published_at: string | null;
}

export interface VacancyWithApplicantCount {
  vacancy_id: string;
  position_title: string;
  status: 'Draft' | 'Published' | 'Closed' | 'Archived';
  employment_type: string;
  created_at: string;
  applicant_count: number;
}

const createVacancySchema = z.object({
  preschoolId: z.string().uuid(),
  positionTitle: z.string().min(3, "Position title must be at least 3 characters."),
  employmentType: z.enum(["Full-time", "Part-time", "Temporary", "Contract"]),
  jobDescription: z.string().optional(),
  applicationDeadline: z.date().optional(),
  askForExperience: z.boolean().default(false),
  askForPhilosophy: z.boolean().default(false),
  askForFirstAid: z.boolean().default(false),
  customQuestionText: z.string().optional(),
});

/**
 * Creates a new vacancy and returns its ID for redirection.
 */
export async function createVacancyAction(payload: z.infer<typeof createVacancySchema>): Promise<{
  success: boolean;
  error?: string;
  vacancyId?: string;
}> {
  const supabase = await createClient();
  const validated = createVacancySchema.safeParse(payload);

  if (!validated.success) {
    return { success: false, error: "Invalid data provided. Please check the form." };
  }

  const { preschoolId, positionTitle, employmentType, ...rest } = validated.data;

  try {
    const { data: newVacancy, error } = await supabase
      .from('recruitment_vacancies')
      .insert({
        preschool_id: preschoolId,
        position_title: positionTitle,
        employment_type: employmentType,
        job_description: rest.jobDescription,
        application_deadline: rest.applicationDeadline?.toISOString(),
        ask_for_experience: rest.askForExperience,
        ask_for_philosophy: rest.askForPhilosophy,
        ask_for_first_aid: rest.askForFirstAid,
        custom_question_text: rest.customQuestionText,
        status: 'Published', // Default to Published, could also be 'Draft'
        published_at: new Date().toISOString(),
      })
      .select('vacancy_id')
      .single();

    if (error) throw error;
    if (!newVacancy) throw new Error("Could not retrieve new vacancy after creation.");

    // Revalidate the main recruitment dashboard to show the new vacancy
    revalidatePath(`/${preschoolId}/recruitment`); // Use preschoolId, not identifier

    return { success: true, vacancyId: newVacancy.vacancy_id };

  } catch (err) {
    const error = err as Error;
    console.error("Error creating vacancy:", error.message);
    return { success: false, error: error.message };
  }
}
// Define the type for the data returned by our SQL function


export async function getVacancyDashboardList(preschoolId: string): Promise<{
  data: VacancyWithApplicantCount[] | null,
  error: string | null
}> {
  const supabase = await createClient();

  try {
    const { data, error } = await supabase.rpc('get_vacancies_with_applicant_counts', {
      p_preschool_id: preschoolId
    });

    if (error) {
      throw new Error(error.message);
    }

    // The data from RPC needs to be cast, as Supabase doesn't know the exact return type
    return { data: data as VacancyWithApplicantCount[], error: null };

  } catch (err) {
    const error = err as Error;
    console.error("Error fetching vacancy dashboard list:", error.message);
    return { data: null, error: error.message };
  }
}
export async function getVacancyPipelineData(vacancyId: string, preschoolId: string): Promise<{
  vacancy: VacancyDetails | null;
  applicants: ApplicantForPipeline[];
  error?: string;
}> {
  const supabase = await createClient();

  try {
    // Fetch vacancy details and applicants in parallel for efficiency
    const [vacancyResult, applicantsResult] = await Promise.all([
      supabase
        .from('recruitment_vacancies')
        .select('vacancy_id, position_title, status, published_at')
        .eq('vacancy_id', vacancyId)
        .eq('preschool_id', preschoolId) // Security check
        .single(),
      supabase
        .from('recruitment_applicants')
        .select('applicant_id, full_name, email, phone_number, resume_url, pipeline_stage, applied_at')
        .eq('vacancy_id', vacancyId)
        .order('applied_at', { ascending: false })
    ]);

    if (vacancyResult.error) {
      // If the vacancy itself is not found, it's a critical error
      throw new Error(`Vacancy not found: ${vacancyResult.error.message}`);
    }

    // applicantsResult.error can be ignored if it just returns an empty array, which is fine.

    return {
      vacancy: vacancyResult.data,
      applicants: applicantsResult.data || [],
    };
  } catch (err) {
    const error = err as Error;
    console.error("Error fetching vacancy pipeline data:", error.message);
    return { vacancy: null, applicants: [], error: error.message };
  }
}

// Add this to your existing recruitmentActions.ts file

// ... (keep all your existing functions and types)


// --- Types and Action for the APPLICANT DETAIL side panel ---

export interface ApplicantNote {
  note_id: string;
  note_content: string;
  created_at: string;
  // You might want to join with the users/staff table to get author name
  // author_name: string;
}

export interface ApplicantDetails extends ApplicantForPipeline {
  // Add the fields that are not in the basic pipeline view
  has_experience: boolean | null;
  teaching_philosophy: string | null;
  has_first_aid: boolean | null;
  custom_question_answer: string | null;
  notes: ApplicantNote[];
}

export async function getApplicantDetails(applicantId: string): Promise<{
  data: ApplicantDetails | null;
  error?: string;
}> {
  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from('recruitment_applicants')
      .select(`
        *,
        notes: recruitment_applicant_notes (
          note_id,
          note_content,
          created_at
        )
      `)
      .eq('applicant_id', applicantId)
      .single();

    if (error) throw error;

    // We need to map the snake_case columns from the DB to our camelCase type
    const formattedData: ApplicantDetails = {
      applicant_id: data.applicant_id,
      full_name: data.full_name,
      email: data.email,
      phone_number: data.phone_number,
      resume_url: data.resume_url,
      pipeline_stage: data.pipeline_stage as ApplicantForPipeline['pipeline_stage'],
      applied_at: data.applied_at,
      has_experience: data.has_experience,
      teaching_philosophy: data.teaching_philosophy,
      has_first_aid: data.has_first_aid,
      custom_question_answer: data.custom_question_answer,
      notes: (data.notes || []).sort(
        (a: ApplicantNote, b: ApplicantNote) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ), // Sort notes newest first
    };

    return { data: formattedData };

  } catch (err) {
    const error = err as Error;
    console.error("Error fetching applicant details:", error.message);
    return { data: null, error: error.message };
  }
}