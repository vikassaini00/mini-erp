import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { fetchStudentHPCDataForPeriodAction } from '@/lib/actions/hpcAdmin';
import { generateHPCHtml } from '@/lib/pdf/hpc-template';
import { generatePdfFromHtml } from '@/lib/pdf/generate-pdf';
import type { SchoolDetailsForPDF, StudentHPCData, HPCData } from '@/lib/types/hpcTypes';

// Define a shared union type for HPC status:
type HPCStatus = 'Draft' | 'Published' | 'Finalized';

// Helper function to convert StudentHPCData to HPCData
function convertToHPCData(data: StudentHPCData): HPCData {
  // Map 'Archived' to 'Finalized' or other desired mapping
  const mapStatus = (status: string): HPCStatus => {
    if (status === 'Archived') return 'Finalized';
    if (status === 'Draft') return 'Draft';
    if (status === 'Published') return 'Published';
    // fallback
    return 'Draft';
  };

  return {
    student_name: data.student_name,
    class_name: data.class_name,
    term: data.term,
    academic_year_name: data.academic_year_name,
    hpc_status: mapStatus(data.hpc_status),
    generated_date: data.generated_date ?? null,
    overall_strengths: data.overall_strengths ?? null,
    overall_areas_for_development: data.overall_areas_for_development ?? null,
    overall_teacher_summary: data.overall_teacher_summary ?? null,
    assessment_data_by_area: data.assessment_data_by_area.map(area => ({
      name: area.name,
      domain: area.domain ?? '',
      outcomes_with_assessments: area.outcomes_with_assessments.map(outcome => ({
        outcome_description: outcome.outcome_description,
        assessments: outcome.assessments.map(assess => ({
          qualitative_remarks: assess.qualitative_remarks,
          rating_scale_value: assess.rating_scale_value ?? null,
          assessment_date: assess.assessment_date,
        })),
      })),
      overall_area_remarks: area.overall_area_remarks ?? null,
    })),
  };
}

export async function GET(
  request: NextRequest,
  props: { params: Promise<{ preschoolId: string; studentId: string; termId: string }> }
) {
  const params = await props.params;
  const { preschoolId, studentId, termId } = params;

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const studentHPCData: StudentHPCData | null = await fetchStudentHPCDataForPeriodAction(preschoolId, studentId, termId);

    const { data: schoolDetailsData } = await supabase
      .from('preschool')
      .select('name, logo_url')
      .eq('id', preschoolId)
      .single();

    if (!studentHPCData || !schoolDetailsData) {
      return new NextResponse("HPC report data or school details not found.", { status: 404 });
    }

    // Convert StudentHPCData to HPCData to satisfy typings
    const hpcData: HPCData = convertToHPCData(studentHPCData);

    const htmlContent = generateHPCHtml(schoolDetailsData as SchoolDetailsForPDF, hpcData);
    const pdfBuffer = await generatePdfFromHtml(htmlContent);

    const filename = `HPC_${hpcData.student_name.replace(/\s/g, '_')}_${hpcData.term}.pdf`;

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error: unknown) {
    console.error("[API_HPC_DOWNLOAD] Failed to generate report:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new NextResponse(`Server error: ${message}`, { status: 500 });
  }
}
