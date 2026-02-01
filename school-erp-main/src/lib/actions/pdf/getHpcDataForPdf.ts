// src/lib/actions/pdf/getHpcDataForPdf.ts

import type { SupabaseClient } from '@supabase/supabase-js';
import type { StudentHPCData } from "@/lib/types/hpcTypes";

type PdfDataParams = {
  preschoolId: string;
  studentId: string;
  termId: string;
};

export type CompleteHpcDataForPdf = {
  hpcData: StudentHPCData;
  studentName: string;
  className: string;
  schoolName: string;
  schoolLogoUrl: string | null;
};

export async function getHpcDataForPdf(
  supabase: SupabaseClient,
  params: PdfDataParams
): Promise<CompleteHpcDataForPdf | null> {
  const logPrefix = `[getHpcDataForPdf][Student: ${params.studentId}]`;
  console.log(`${logPrefix} Data fetching for PDF initiated.`);

  try {
    // 1. Fetch the HPC profile data using the passed-in admin client
    const { data: hpcData, error: hpcError } = await supabase.rpc(
        "get_student_hpc_profile_data",
        {
          p_student_id: params.studentId,
          p_academic_term_id: params.termId,
          p_preschool_id: params.preschoolId,
        }
      ).single();

    if (hpcError) {
      console.error(`${logPrefix} FAILED. Error from RPC call:`, hpcError);
      return null;
    }
    
    // 2. Fetch the student details using the passed-in admin client
    const { data: studentDetails, error: studentError } = await supabase
      .from('student')
      .select(`
        first_name, last_name,
        class:class_id (name),
        school:preschool_id (name, logo_url)
      `)
      .eq('student_id', params.studentId)
      .single();

    if (studentError || !studentDetails) {
      console.error(`${logPrefix} FAILED. Could not fetch student details.`, { studentError });
      return null;
    }

    // ✅ THE FIX IS HERE:
    // Safely handle the data structure and then confidently cast the types.

    // First, handle the 'school' relationship
    const rawSchoolData = Array.isArray(studentDetails.school) 
      ? studentDetails.school[0] 
      : studentDetails.school;
    const school = rawSchoolData as unknown as { name: string; logo_url: string | null };

    // Next, handle the 'class' relationship
    const rawClassData = Array.isArray(studentDetails.class)
      ? studentDetails.class[0]
      : studentDetails.class;
    const studentClass = rawClassData as unknown as { name: string };
    
    console.log(`${logPrefix} Data fetching successful and processed.`);

    return {
      hpcData: hpcData as StudentHPCData,
      studentName: `${studentDetails.first_name} ${studentDetails.last_name}`,
      className: studentClass?.name || 'N/A',
      schoolName: school?.name || 'Preschool Name',
      schoolLogoUrl: school?.logo_url ?? null,
    };

  } catch (error: any) {
    console.error(`${logPrefix} CRITICAL ERROR during data fetching:`, error);
    throw new Error(`Failed to fetch data for PDF: ${error.message}`);
  }
}