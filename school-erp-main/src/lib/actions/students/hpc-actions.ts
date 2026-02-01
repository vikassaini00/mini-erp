"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { HpcObservationFormState, StudentHpcObservationData } from "@/lib/types/hpcTypes";

const ObservationSchema = z.object({
  preschool_id: z.string().uuid(),
  student_id: z.string().uuid(),
  class_id: z.string().uuid(),
  academic_term_id: z.string().uuid(),
  indicator_id: z.string().uuid(),
  observed_by_staff_id: z.string().uuid(),
  observation_date: z.string().optional(),
  qualitative_notes: z.string().min(2, "Observation notes are required."),
  observed_level_scale_id: z.string().uuid().nullable().optional(),
  observation_id: z.string().uuid().optional(), // For update
});

/**
 * Save or update a single student HPC observation.
 */
export async function saveStudentHpcObservationAction(
  prevState: HpcObservationFormState,
  formData: FormData
): Promise<HpcObservationFormState> {
  const input = Object.fromEntries(formData.entries());
  const parsed = ObservationSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const {
    observation_id,
    ...payloadData
  } = parsed.data;

  const supabase = await createClient();

  const payload = {
    ...payloadData,
    observed_level_scale_id: payloadData.observed_level_scale_id || null,
    observation_date: payloadData.observation_date || new Date().toISOString().split("T")[0],
  };

  const { data, error } = observation_id
    ? await supabase
        .from("student_hpc_observations")
        .update(payload)
        .eq("observation_id", observation_id)
        .select("*")
        .single()
    : await supabase
        .from("student_hpc_observations")
        .insert(payload)
        .select("*")
        .single();

  if (error || !data) {
    return {
      success: false,
      message: error?.message || "Failed to save observation.",
    };
  }
  
  // Revalidate the specific student's HPC page
  revalidatePath(`/${data.preschool_id}/(teacher)/class/${data.class_id}/students/${data.student_id}/hpc`);

  return {
    success: true,
    message: "Observation saved successfully.",
    observation: data as StudentHpcObservationData,
  };
}