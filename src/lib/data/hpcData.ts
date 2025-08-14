import type { NextApiRequest, NextApiResponse } from 'next';
import { createPagesServerClient } from '@supabase/auth-helpers-nextjs'; // Import the client creator here
import type { CompleteHpcDataForPdf, StudentHPCData } from '@/lib/types/hpcTypes'; // Adjusted type import path

/**
 * A pure data-fetching utility that works specifically in the Pages Router context.
 * It creates its own context-aware Supabase client.
 */
export async function fetchHpcDataForPdf(
  req: NextApiRequest,
  res: NextApiResponse,
  preschoolId: string,
  studentId: string,
  termId: string
): Promise<CompleteHpcDataForPdf | null> {
  // ✅ FIX 1: Create the client inside this function, avoiding the type conflict.
  const supabase = createPagesServerClient({ req, res });

  // This is a placeholder for your complex HPC data fetching logic.
  // Ideally, you would have a non-auth RPC function to call here.
  // For now, we'll construct a mock object.
  const { data: hpcReport, error: hpcError } = await supabase
    .from('hpc_reports')
    .select('*')
    .eq('student_id', studentId)
    .eq('term_id', termId)
    .maybeSingle();

  // If there's an error fetching the report, we can't proceed.
  if (hpcError) {
    console.error("Error fetching HPC report data:", hpcError);
    return null;
  }

  // NOTE: This is a simplified reconstruction. A full version would fetch domains, indicators, and observations.
  const hpcData: StudentHPCData = {
    student_id: studentId,
    term_id: termId,
    term: hpcReport?.term || 'N/A', // Placeholder
    academic_year_name: '2024-2025', // Placeholder
    hpc_status: (hpcReport?.status as 'Draft' | 'Published') || 'Draft',
    generated_date: hpcReport?.generated_date || null,
    summary: {
      overall_teacher_summary: hpcReport?.teacher_summary || null,
      overall_strengths: hpcReport?.strengths || null,
      overall_areas_for_development: hpcReport?.areas_for_development || null,
    },
    assessment_data_by_area: [], // Placeholder for detailed assessment data
  };

  // Now, fetch the student details
  const { data: studentDetails, error: studentError } = await supabase
    .from('student')
    .select(`
      first_name, last_name,
      class:class_id (name),
      school:preschool (name, logo_url)
    `)
    .eq('student_id', studentId)
    .single();

  if (studentError) {
    console.error("Error fetching student details for PDF:", studentError);
    return null;
  }

  // ✅ FIX 2: Correctly handle the array results from the nested queries.
  const schoolArray = studentDetails.school as { name: string, logo_url: string | null }[];
  const school = schoolArray?.[0]; // Safely get the first element

  const classArray = studentDetails.class as { name: string }[];
  const studentClass = classArray?.[0]; // Safely get the first element

  return {
    hpcData,
    studentName: `${studentDetails.first_name} ${studentDetails.last_name}`,
    className: studentClass?.name || 'N/A',
    schoolName: school?.name || 'Preschool Name',
    schoolLogoUrl: school?.logo_url || null,
  };
}