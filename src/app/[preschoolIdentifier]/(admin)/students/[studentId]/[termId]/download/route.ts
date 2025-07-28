// src/app/api/hpc/[preschoolId]/[studentId]/[termId]/download/route.ts

import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

import { fetchStudentHPCDataForPeriodAction } from '@/lib/actions/hpcAdmin';
import { generateHPCHtml } from '@/lib/pdf/hpc-template';
import { generatePdfFromHtml } from '@/lib/pdf/generate-pdf';

import type { SchoolDetailsForPDF, StudentHPCData, HPCData } from '@/lib/types/hpcTypes';

function mapStudentHPCToHPCData(input: StudentHPCData): HPCData | null {
  if (input.hpc_status === 'Archived') {
    // Archived status: no report generation, return null to indicate error
    return null;
  }

  return {
    student_name: input.student_name,
    class_name: input.class_name,
    term: input.term,
    academic_year_name: input.academic_year_name,
    hpc_status: input.hpc_status === 'Published' ? 'Published' : 'Draft', 
    generated_date: input.generated_date ?? null,
    overall_strengths: input.overall_strengths ?? null,
    overall_areas_for_development: input.overall_areas_for_development ?? null,
    overall_teacher_summary: input.overall_teacher_summary ?? null,
    assessment_data_by_area: input.assessment_data_by_area.map(area => ({
      name: area.name,
      domain: area.domain ?? '',
      outcomes_with_assessments: area.outcomes_with_assessments.map(outcome => ({
        outcome_description: outcome.outcome_description,
        assessments: outcome.assessments.map(assessment => ({
          qualitative_remarks: assessment.qualitative_remarks,
          rating_scale_value: assessment.rating_scale_value ?? null,
          assessment_date: assessment.assessment_date,
        })),
      })),
    })),
  };
}

export async function GET(
  request: NextRequest,
  props: { params: Promise<{ preschoolId: string; studentId: string; termId: string }> }
) {
  const params = await props.params;
  const { preschoolId, studentId, termId } = params;
  console.log(`[API_HPC_DOWNLOAD] Request received for Preschool: ${preschoolId}, Student: ${studentId}, Term: ${termId}`);

  try {
    const supabase = await createClient();
    
    // --- 1. Authentication ---
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // --- 2. Fetch Data ---
    const [hpcDataRaw, schoolDetailsResult] = await Promise.all([
      fetchStudentHPCDataForPeriodAction(preschoolId, studentId, termId),
      supabase.from('preschool').select('name, logo_url').eq('id', preschoolId).single()
    ]);

    if (!hpcDataRaw || !schoolDetailsResult.data) {
      console.error("HPC data or school details not found.");
      return new NextResponse("HPC report data or school details could not be found.", { status: 404 });
    }

    // --- 3. Map raw HPC data to expected HPCData type ---
    const hpcDataForTemplate = mapStudentHPCToHPCData(hpcDataRaw);
    if (!hpcDataForTemplate) {
      return new NextResponse("Cannot generate report for archived HPC data.", { status: 400 });
    }

    // --- 4. Generate HTML and PDF ---
    const schoolDetails: SchoolDetailsForPDF = schoolDetailsResult.data;
    const htmlContent = generateHPCHtml(schoolDetails, hpcDataForTemplate);
    const pdfBuffer = await generatePdfFromHtml(htmlContent);

    // --- 5. Return PDF response ---
    const filename = `HPC_${hpcDataForTemplate.student_name.replace(/\s/g, '_')}_${hpcDataForTemplate.term}.pdf`;
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error: unknown) {
    const errMsg =
      error instanceof Error
        ? error.message
        : typeof error === "string"
        ? error
        : "Unknown error";
    console.error("[API_HPC_DOWNLOAD] Critical error:", error);
    return new NextResponse(`Failed to generate the report: ${errMsg}`, { status: 500 });
  }
}
