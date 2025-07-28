"use server";

import { createClient } from "@/lib/supabase/component";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { 
    HPCPeriodOption, 
    StudentHPCData, 
    AssessmentAreaForHPC,  
    AssessmentRecordForHPC,
    FinalizeHPCFormState // This is the key type for our form action
} from "@/lib/types/hpcTypes";

// --- Local Zod Schema for Form Validation ---
// FIX 1: The schema now includes all IDs that will be passed from the form.
const HPCSummaryAdminFinalizeSchema = z.object({
    preschool_id: z.string().uuid("Internal error: Missing Preschool ID."),
    student_id: z.string().uuid("Internal error: Missing Student ID."),
    academic_term_id: z.string().uuid("An academic term must be selected."),
    admin_staff_id: z.string().uuid("Internal error: Missing Admin user ID."),
    class_id: z.string().uuid("Class ID is required for summary context."),
    overall_teacher_summary: z.string().max(2000).optional().nullable().transform(val => val === "" ? null : val),
    overall_strengths: z.string().max(1000).optional().nullable().transform(val => val === "" ? null : val),
    overall_areas_for_development: z.string().max(1000).optional().nullable().transform(val => val === "" ? null : val),
});

// --- Type definitions for raw database query results ---
// These are local helper types and are fine as they are.
type HpcIndicatorFromDB = {
    indicator_id: string;
    name: string;
    description: string | null;
};

type HpcDomainFromDB = {
    domain_id: string;
    name: string;
    description: string | null;
    hpc_indicators: HpcIndicatorFromDB[] | null;
};

type HpcObservationFromDB = {
    observation_id: string;
    indicator_id: string | null;
    observation_date: string;
    qualitative_notes: string | null;
    scale: { name: string | null; } | null;
    observer: { first_name: string | null; last_name: string | null; } | null;
};
type StudentWithClassFromDB = {
    student_id: string;
    first_name: string | null;
    last_name: string | null;
    // This could be an array OR a single object depending on the Supabase client version and query
    class: { name: string }[] | { name: string } | null; 
};
// --- Server Actions ---

// This function is fine. No changes needed.
export async function fetchStudentDetailsForHPCPage(preschoolId: string, studentId: string): Promise<{ student_id: string; name: string; class_name?: string } | null> {
    const supabase = await createClient();
    try {
        const { data, error } = await supabase
            .from('student')
            .select('student_id, first_name, last_name, class:class_id (name)')
            .eq('preschool_id', preschoolId)
            .eq('student_id', studentId)
            .single<StudentWithClassFromDB>();

        if (error) throw error;
        
        const className = Array.isArray(data.class) ? data.class[0]?.name : data.class?.name;
        
        return {
            student_id: data.student_id,
            name: `${data.first_name || ''} ${data.last_name || ''}`.trim(),
            class_name: className,
        };
    } catch (error) {
        console.error(`[HPC_ADMIN_ACTION] Error fetching student details:`, error);
        return null;
    }
}

// This function is fine. No changes needed.
export async function fetchAvailableHPCPeriodsAction(preschoolId: string): Promise<HPCPeriodOption[]> {
    const supabase = await createClient();
    try {
        const { data, error } = await supabase
            .from('academic_term')
            .select('term_id, name')
            .eq('preschool_id', preschoolId)
            .order('start_date', { ascending: false });

        if (error) throw error;
        
        return (data || []).map(term => ({
            value: term.term_id,
            label: term.name,
        }));
    } catch (error) {
        console.error("[HPC_ADMIN_ACTION] Unexpected error fetching HPC periods:", error);
        return [];
    }
}

// This function is fine. No changes needed.
export async function getStudentHpcProfileDataByTerm(
    preschoolId: string, 
    studentId: string, 
    academicTermId: string | undefined
): Promise<StudentHPCData | null> {
    if (!academicTermId || academicTermId === 'undefined') return null;

    const supabase = await createClient();
    try {
        // Fetch all data concurrently for performance
        const [studentRes, termRes, domainsRes, observationsRes, summaryRes] = await Promise.all([
            supabase.from('student').select('first_name, last_name, class:class_id(name, section)').eq('student_id', studentId).single(),
            supabase.from('academic_term').select('name, academic_year:academic_year_id(year_name)').eq('term_id', academicTermId).single(),
            supabase.from('hpc_domains').select('domain_id, name, description, hpc_indicators(indicator_id, name, description)').or(`preschool_id.eq.${preschoolId},preschool_id.is.null`).order('sequence_order'),
            supabase.from('student_hpc_observations').select('*, scale:observed_level_scale_id(name), observer:observed_by_staff_id(first_name, last_name)').eq('student_id', studentId).eq('academic_term_id', academicTermId),
            supabase.from('student_hpc_summary').select('*').eq('student_id', studentId).eq('academic_term_id', academicTermId).maybeSingle()
        ]);

        if (studentRes.error) throw studentRes.error;
        if (termRes.error) throw termRes.error;
        if (domainsRes.error) throw domainsRes.error;
        if (observationsRes.error) throw observationsRes.error;
        if (summaryRes.error) throw summaryRes.error;

        const studentInfo = studentRes.data;
        const termInfo = termRes.data;
        const domainsData = domainsRes.data as HpcDomainFromDB[];
        const observationsData = observationsRes.data as HpcObservationFromDB[];
        const summaryData = summaryRes.data;

        const observationsMap: Record<string, HpcObservationFromDB> = {};
        observationsData.forEach(obs => { if (obs.indicator_id) observationsMap[obs.indicator_id] = obs; });

        const assessment_data_by_area: AssessmentAreaForHPC[] = domainsData.map(domain => ({
            area_id: domain.domain_id,
            name: domain.name,
            domain: domain.name,
            outcomes_with_assessments: (domain.hpc_indicators || []).map((indicator: HpcIndicatorFromDB) => {
                const obs = observationsMap[indicator.indicator_id];
                const assessments: AssessmentRecordForHPC[] = obs ? [{
                    assessment_id: obs.observation_id,
                    assessment_date: obs.observation_date,
                    rating_scale_value: obs.scale?.name || null,
                    qualitative_remarks: obs.qualitative_notes?? "", 
                }] : [];
                return { outcome_id: indicator.indicator_id, outcome_description: indicator.name, assessments };
            }),
            overall_area_remarks: null,
        }));

        const studentClass = Array.isArray(studentInfo.class) ? studentInfo.class[0] : studentInfo.class;
        const academicYear = Array.isArray(termInfo.academic_year) ? termInfo.academic_year[0] : termInfo.academic_year;
        const className = studentClass ? `${studentClass.name} ${studentClass.section || ''}`.trim() : "N/A";

        return {
            student_id: studentId,
            student_name: `${studentInfo.first_name || ''} ${studentInfo.last_name || ''}`.trim(),
            class_name: className,
            academic_year_name: academicYear?.year_name || "N/A",
            term: termInfo.name,
            assessment_data_by_area,
            summary: {
              overall_teacher_summary: summaryData?.teacher_comments || null,
              overall_strengths: summaryData?.overall_strengths || null,
              overall_areas_for_development: summaryData?.areas_for_development || null,
            },
            hpc_status: (summaryData?.status as StudentHPCData['hpc_status']) || 'Draft',
            generated_date: summaryData?.generated_on || null,
        };
    } catch (error) {
        console.error(`[HPC_ADMIN_ACTION] UNEXPECTED CRITICAL ERROR in getStudentHpcProfileDataByTerm:`, error);
        return null;
    }
}


// FIX 2: This entire function is refactored to be compatible with useActionState.
export async function finalizeAndPublishHPCAction(
  prevState: FinalizeHPCFormState,
  formData: FormData
): Promise<FinalizeHPCFormState> {
    const supabase = await createClient();
    const rawData = Object.fromEntries(formData.entries());

    // Use the updated schema to validate all data from the form
    const validatedFields = HPCSummaryAdminFinalizeSchema.safeParse(rawData);

    if (!validatedFields.success) {
        return {
            success: false,
            message: "Validation failed. Please check the fields.",
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }
    
    // Destructure all needed data from the validated form fields
    const { 
      preschool_id,
      student_id,
      academic_term_id,
      admin_staff_id,
      class_id,
      overall_teacher_summary,
      overall_strengths,
      overall_areas_for_development,
    } = validatedFields.data;

    try {
        const { error } = await supabase
            .from('student_hpc_summary')
            .upsert({
                preschool_id: preschool_id,
                student_id: student_id,
                academic_term_id: academic_term_id,
                class_id: class_id,
                teacher_comments: overall_teacher_summary,
                overall_strengths: overall_strengths,
                areas_for_development: overall_areas_for_development,
                status: 'Published' as const,
                generated_by_staff_id: admin_staff_id,
                generated_on: new Date().toISOString(),
            }, { onConflict: 'preschool_id, student_id, academic_term_id' });

        if (error) throw error;

        // Revalidate paths to ensure fresh data is shown on related pages
        revalidatePath(`/${preschool_id}/admin/students/${student_id}/profile`);
        revalidatePath(`/${preschool_id}/admin/students/${student_id}/hpc`);
        
        // Return a simple success object that matches the FinalizeHPCFormState type
        return { success: true, message: "HPC has been successfully published." };

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "An unknown database error occurred.";
        console.error("[HPC_ADMIN_ACTION] Error during finalizeAndPublishHPCAction:", errorMessage);
        
        // Return a simple error object that matches the FinalizeHPCFormState type
        return { success: false, message: errorMessage };
    }
}