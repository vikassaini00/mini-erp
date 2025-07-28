// src/lib/actions/hpcActions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { HpcDomain, HpcObservationScale, StudentHpcObservationData, HpcObservationFormState } from "@/lib/types/hpcTypes";

const ObservationFormSchema = z.object({
    preschool_id: z.string().uuid(),
    student_id: z.string().uuid(),
    class_id: z.string().uuid(),
    academic_term_id: z.string().uuid(),
    indicator_id: z.string().uuid(),
    observation_date: z.string().refine((date) => !isNaN(Date.parse(date)), { message: "Invalid observation date." }),
    observed_level_scale_id: z.string().uuid().optional().nullable().or(z.literal('')),
    qualitative_notes: z.string().min(1, "Observation notes cannot be empty.").max(5000),
    observed_by_staff_id: z.string().uuid(),
    observation_id: z.string().uuid().optional(),
});

export async function getHpcStructure(preschoolId: string): Promise<HpcDomain[]> {
    const supabase = await createClient();
    try {
        const { data: domains, error } = await supabase
            .from('hpc_domains')
            .select(`
        domain_id,
        name,
        description,
        sequence_order,
        hpc_indicators (
          indicator_id,
          domain_id,
          name,
          description,
          age_group_tags,
          sequence_order
        )
      `)
            .or(`preschool_id.eq.${preschoolId},preschool_id.is.null`)
            .order('sequence_order', { ascending: true })
            .order('sequence_order', { foreignTable: 'hpc_indicators', ascending: true });

        if (error) {
            console.error("[HPC_ACTION] Error fetching HPC domains and indicators:", error);
            return [];
        }
        return (domains || []).map(d => ({ ...d, indicators: d.hpc_indicators || [] })) as HpcDomain[];
    } catch (e: unknown) {
        console.error("[HPC_ACTION] Unexpected error in getHpcStructure:", e);
        return [];
    }
}

export async function getHpcObservationScales(preschoolId: string): Promise<HpcObservationScale[]> {
    const supabase = await createClient();
    try {
        const { data, error } = await supabase
            .from('hpc_observation_scales')
            .select('*')
            .or(`preschool_id.eq.${preschoolId},preschool_id.is.null`)
            .order('sequence_order', { ascending: true });
        if (error) throw error;
        return data || [];
    } catch (e: unknown) {
        console.error("[HPC_ACTION] Error fetching HPC observation scales:", e);
        return [];
    }
}

export async function getStudentHpcObservationsForTerm(preschoolId: string, studentId: string, academicTermId: string): Promise<StudentHpcObservationData[]> {
    const supabase = await createClient();
    try {
        const { data, error } = await supabase
            .from('student_hpc_observations')
            .select('*')
            .eq('preschool_id', preschoolId)
            .eq('student_id', studentId)
            .eq('academic_term_id', academicTermId);

        if (error) {
            console.error("[HPC_ACTION] Error fetching student HPC observations:", error);
            return [];
        }
        return (data || []).map(obs => ({
            ...obs,
            observation_date: obs.observation_date
        })) as StudentHpcObservationData[];
    } catch (e: unknown) {
        console.error("[HPC_ACTION] Unexpected error fetching student HPC observations:", e);
        return [];
    }
}


export async function saveStudentHpcObservationAction(prevState: HpcObservationFormState | undefined, formData: FormData): Promise<HpcObservationFormState> {
    const supabase = await createClient();
    const rawData = Object.fromEntries(formData.entries());

    const validatedFields = ObservationFormSchema.safeParse({
        ...rawData,
        observed_level_scale_id: rawData.observed_level_scale_id === '' ? null : rawData.observed_level_scale_id,
        observation_date: rawData.observation_date ? new Date(rawData.observation_date as string).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    });

    if (!validatedFields.success) {
        console.error("[HPC_ACTION] Save Observation validation failed:", validatedFields.error.flatten().fieldErrors);
        return {
            success: false,
            message: "Validation failed.",
            fieldErrors: validatedFields.error.flatten().fieldErrors,
            errors: validatedFields.error.issues,
            observation: null
        };
    }

    const { observation_id, ...dataToUpsert } = validatedFields.data;

    try {
        let savedObservation: StudentHpcObservationData | null = null;
        let error: unknown = null;

        if (observation_id) {
            const { data, error: updateError } = await supabase
                .from('student_hpc_observations')
                .update(dataToUpsert)
                .eq('observation_id', observation_id)
                .eq('preschool_id', dataToUpsert.preschool_id)
                .select()
                .single();
            savedObservation = data;
            error = updateError;
        } else {
            const { data, error: insertError } = await supabase
                .from('student_hpc_observations')
                .upsert(dataToUpsert, { onConflict: 'student_id, academic_term_id, indicator_id' })
                .select()
                .single();
            savedObservation = data;
            error = insertError;
        }

        if (error) {
            console.error("[HPC_ACTION] Error saving student HPC observation:", JSON.stringify(error, null, 2));
            return {
                success: false,
                message: (error as { message?: string }).message || "Database error.",
                observation: null,
                errors: [],
                fieldErrors: {}
            };
        }

        if (!savedObservation) {
            return {
                success: false,
                message: "Failed to save observation, no data returned.",
                observation: null,
                errors: [],
                fieldErrors: {}
            };
        }

        revalidatePath(`/${dataToUpsert.preschool_id}/teacher/class/${dataToUpsert.class_id}/assessments`);

        return {
            success: true,
            message: "Observation saved successfully.",
            observation: savedObservation as StudentHpcObservationData,
            errors: [],
            fieldErrors: {}
        };

    } catch (e: unknown) {
        const errorMessage = (e as Error)?.message || "An unexpected error occurred.";
        console.error("[HPC_ACTION] Unexpected error saving student HPC observation:", e);
        return {
            success: false,
            message: errorMessage,
            observation: null,
            errors: [],
            fieldErrors: {}
        };
    }
}
