// src/lib/actions/hpcAdmin/getDataForPdf.ts

import type { SupabaseClient } from '@supabase/supabase-js';
import type { StudentHPCData } from "@/lib/types/hpcTypes";
import { getStudentHpcProfileDataByTerm } from "./getStudentHPCData";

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

export async function getDataForPdf(
  supabase: SupabaseClient,
  params: PdfDataParams 
): Promise<CompleteHpcDataForPdf | null> {
  const logPrefix = `[getDataForPdf][Student: ${params.studentId}]`;
  console.log(`${logPrefix} Data fetching initiated.`);

  try {
    const [hpcData, studentDetails] = await Promise.all([
      getStudentHpcProfileDataByTerm(params.preschoolId, params.studentId, params.termId),
      supabase
        .from('student')
        .select(`
          first_name, last_name,
          class:class_id (name),
          school:preschool_id (name, logo_url)
        `)
        .eq('student_id', params.studentId)
        .single(),
    ]);

    if (!hpcData || studentDetails.error || !studentDetails.data) {
      console.error(`${logPrefix} FAILED: Critical data is missing.`, { 
        hpcDataFound: !!hpcData, 
        studentDetailsError: studentDetails.error?.message || "No error message"
      });
      return null;
    }
    
    const student = studentDetails.data;

    // ✅ THE FIX IS HERE:
    // We safely handle the case where the joined data could be an array or a single object.
    // Then we use the "as unknown as" pattern to confidently assert the final type.

    // 1. Handle the 'school' relationship
    const schoolData = Array.isArray(student.school) ? student.school[0] : student.school;
    const school = schoolData as unknown as { name: string; logo_url: string | null };

    // 2. Handle the 'class' relationship
    const classData = Array.isArray(student.class) ? student.class[0] : student.class;
    const studentClass = classData as unknown as { name: string };
    
    console.log(`${logPrefix} Data fetching successful and processed.`);

    return {
      hpcData,
      studentName: `${student.first_name} ${student.last_name}`,
      className: studentClass?.name || 'N/A',
      schoolName: school?.name || 'Preschool Name',
      schoolLogoUrl: school?.logo_url ?? null,
    };

  } catch (error: any) {
    console.error(`${logPrefix} CRITICAL ERROR during data fetching:`, error);
    throw new Error(`Failed to fetch data for PDF: ${error.message}`);
  }
}