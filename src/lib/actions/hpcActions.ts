"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { HpcDomain, HpcScale, StudentHpcObservationData, HpcObservationFormState } from "@/lib/types/hpcTypes";

/**
 * Zod schema for validating the incoming observation form data from the teacher's assessment page.
 */
const ObservationFormSchema = z.object({
    preschool_id: z.string().uuid(),
    student_id: z.string().uuid(),
    class_id: z.string().uuid(),
    academic_term_id: z.string().uuid(),
    indicator_id: z.string().uuid(),
    observation_date: z.string().refine((date) => !isNaN(Date.parse(date)), { message: "Invalid date." }),
    observed_level_scale_id: z.string().uuid().optional().nullable(),
    qualitative_notes: z.string().min(1, "Notes cannot be empty.").max(5000),
    observed_by_staff_id: z.string().uuid(),
    observation_id: z.string().uuid().optional().nullable(), // For updates
});

/**
 * Fetches the complete HPC structure (domains and their nested indicators) for a preschool.
 * This is used by the teacher assessment page to build the accordion UI.
 */
export async function getHpcStructure(preschoolId: string): Promise<HpcDomain[]> {
    const supabase = await createClient();
    try {
        const { data, error } = await supabase
            .from('hpc_domains')
            .select('*, hpc_indicators(*)')
            .or(`preschool_id.eq.${preschoolId},preschool_id.is.null`)
            .order('sequence_order', { ascending: true })
            .order('sequence_order', { referencedTable: 'hpc_indicators', ascending: true });

        if (error) {
            console.error("[HPC_ACTION] Error fetching HPC structure:", error);
            return [];
        }
        
        // Map the raw Supabase result to match the clean `HpcDomain` type
        const structuredData = (data || []).map(d => ({
            ...d,
            indicators: d.hpc_indicators || [],
        }));
        
        return structuredData as HpcDomain[];
    } catch (e) {
        console.error("[HPC_ACTION] Unexpected error in getHpcStructure:", e);
        return [];
    }
}

/**
 * Fetches all available HPC observation rating scales for a preschool.
 * Used by the teacher assessment page to populate the "Observed Level" dropdown.
 */
export async function getHpcObservationScales(preschoolId: string): Promise<HpcScale[]> {
    const supabase = await createClient();
    try {
        const { data, error } = await supabase
            .from('hpc_observation_scales')
            .select('*')
            .or(`preschool_id.eq.${preschoolId},preschool_id.is.null`)
            .order('sequence_order', { ascending: true });

        if (error) throw error;
        return data || [];
    } catch (e) {
        console.error("[HPC_ACTION] Error fetching HPC observation scales:", e);
        return [];
    }
}

/**
 * Fetches all existing HPC observations for a single student within a specific term.
 * Used by the teacher assessment page to pre-fill the forms with existing data.
 */
export async function getStudentHpcObservationsForTerm(
    preschoolId: string, 
    studentId: string, 
    academicTermId: string
): Promise<StudentHpcObservationData[]> {
    const supabase = await createClient();
    try {
        const { data, error } = await supabase
            .from('student_hpc_observations')
            .select('*')
            .eq('preschool_id', preschoolId)
            .eq('student_id', studentId)
            .eq('academic_term_id', academicTermId);

        if (error) {
            console.error("[HPC_ACTION] Error fetching student observations:", error);
            return [];
        }
        return data || [];
    } catch (e) {
        console.error("[HPC_ACTION] Unexpected error fetching student observations:", e);
        return [];
    }
}

/**
 * A server action to save or update a single student observation from the teacher's form.
 */
export async function saveStudentHpcObservationAction(
    prevState: HpcObservationFormState, 
    formData: FormData
): Promise<HpcObservationFormState> {
    const supabase = await createClient();
    const rawData = Object.fromEntries(formData.entries());

    // ✅ THIS IS THE FIX:
    // Create a new object to hold the sanitized data for validation.
    // We spread the original `rawData` and then explicitly override the
    // properties that need to be converted from empty strings to `null`.
    const dataToValidate = {
        ...rawData,
        observed_level_scale_id: rawData.observed_level_scale_id === '' ? null : rawData.observed_level_scale_id,
        observation_id: rawData.observation_id === '' ? null : rawData.observation_id,
    };

    // Now, we pass this new, correctly-shaped object to Zod.
    const validatedFields = ObservationFormSchema.safeParse(dataToValidate);

    if (!validatedFields.success) {
        return {
            success: false,
            message: "Validation failed.",
            fieldErrors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { observation_id, ...dataToUpsert } = validatedFields.data;

    try {
        const { data: savedObservation, error } = await supabase
            .from('student_hpc_observations')
            .upsert(dataToUpsert, { onConflict: 'student_id, academic_term_id, indicator_id' })
            .select()
            .single();

        if (error) throw error;
        if (!savedObservation) throw new Error("Upsert succeeded but no data was returned.");
        
        revalidatePath(`/${dataToUpsert.preschool_id}/teacher/class/${dataToUpsert.class_id}/assessments`);

        return {
            success: true,
            message: "Observation saved.",
            observation: savedObservation as StudentHpcObservationData,
        };
    } catch (e: unknown) {
        const error = e as Error;
        console.error("[HPC_ACTION] Error saving observation:", error);
        return { success: false, message: error.message || "A database error occurred." };
    }
}