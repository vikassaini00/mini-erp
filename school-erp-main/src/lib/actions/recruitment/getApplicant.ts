"use server";
import { createClient } from "@/lib/supabase/server";
// ✅ THE FIX: Import the necessary types from your central types file.
import type { ApplicantForPipeline } from "@/lib/types/recruitmentTypes";
import type { ApplicantForPipelineWithDetails } from "@/lib/types/recruitmentTypes";
/**
 * Fetches a paginated list of applicants for a specific vacancy and pipeline stage.
 * This is the primary data source for the ATS-style dashboard.
 * 
 * @param payload - An object containing vacancyId, stage, and optional pagination params.
 * @returns An object with the paginated applicant data and total count.
 */
export async function getApplicantsForStage(payload: {
  vacancyId: string;
  stage: ApplicantForPipeline['pipeline_stage'];
  page?: number;
  limit?: number;
}): Promise<{
  data: {
    // ✅ Use the new, more detailed type in the return signature
    applicants: ApplicantForPipelineWithDetails[];
    totalCount: number;
  } | null;
  error?: string;
}> {
  const supabase = await createClient();
  const { vacancyId, stage, page = 1, limit = 10 } = payload;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  try {
    const { count, error: countError } = await supabase
      .from('recruitment_applicants')
      .select('*', { count: 'exact', head: true })
      .eq('vacancy_id', vacancyId)
      .eq('pipeline_stage', stage);

    if (countError) throw countError;

    // ✅ THE FIX: Add `has_experience` to the select query
    const { data, error } = await supabase
      .from('recruitment_applicants')
      .select('applicant_id, full_name, email, phone_number, resume_url, pipeline_stage, applied_at, has_experience')
      .eq('vacancy_id', vacancyId)
      .eq('pipeline_stage', stage)
      .order('applied_at', { ascending: false })
      .range(from, to);
    
    if (error) throw error;
    
    // The `data` now matches the ApplicantForPipelineWithDetails type
    return { data: { applicants: data, totalCount: count || 0 } };

  } catch (err) {
    const error = err as Error;
    console.error(`Error fetching applicants for stage ${stage}:`, error.message);
    return { data: null, error: "Failed to load applicants." };
  }
}