"use server";

import { createClient } from "@/lib/supabase/component";
import type {
  StudentHPCData,
  AssessmentAreaForHPC,
  AssessmentRecordForHPC,
  HPCIndicator,
  HPCDomain,
  ObservationRecord,
} from "@/lib/types/hpcTypes";

// 1. Local interface to resolve Supabase relation fields
interface StudentInfo {
  first_name: string;
  last_name: string;
  class: {
    name: string;
    section: string;
  } | null;
}

interface TermInfo {
  name: string;
  academic_year: {
    year_name: string;
  } | null;
}

export async function getStudentHpcProfileDataByTerm(
  preschoolId: string,
  studentId: string,
  academicTermId: string | undefined
): Promise<StudentHPCData | null> {
  if (!academicTermId || academicTermId === "undefined") {
    console.warn("getStudentHpcProfileDataByTerm called without valid academicTermId");
    return null;
  }

  const supabase = await createClient();

  try {
    // 2. Fetch student info
    const { data: studentInfo, error: studentErr } = await supabase
      .from("student")
      .select("first_name, last_name, class:class_id ( name, section )")
      .eq("student_id", studentId)
      .eq("preschool_id", preschoolId)
      .single<StudentInfo>();

    if (studentErr || !studentInfo) {
      console.error("Error fetching student info:", studentErr?.message);
      return null;
    }

    // 3. Fetch academic term info
    const { data: termInfo, error: termErr } = await supabase
      .from("academic_term")
      .select("name, academic_year:academic_year_id ( year_name )")
      .eq("term_id", academicTermId)
      .eq("preschool_id", preschoolId)
      .single<TermInfo>();

    if (termErr || !termInfo) {
      console.error("Error fetching term info:", termErr?.message);
      return null;
    }

    // 4. Fetch HPC domains and indicators
    const { data: domainsData, error: domainsErr } = await supabase
      .from("hpc_domains")
      .select("domain_id, name, description, hpc_indicators (indicator_id, name, description, sequence_order)")
      .or(`preschool_id.eq.${preschoolId},preschool_id.is.null`)
      .order("sequence_order")
      .order("sequence_order", { foreignTable: "hpc_indicators" });

    if (domainsErr || !domainsData) {
      console.error("Error fetching domains and indicators:", domainsErr?.message);
      return null;
    }

    // 5. Fetch observations
    const { data: observationsData, error: obsErr } = await supabase
      .from("student_hpc_observations")
      .select(
        "*, scale:observed_level_scale_id (name, color_code), observer:observed_by_staff_id (first_name, last_name)"
      )
      .eq("preschool_id", preschoolId)
      .eq("student_id", studentId)
      .eq("academic_term_id", academicTermId);

    if (obsErr) {
      console.error("HPC Observations error:", obsErr);
    }

    const observationsMap: Record<string, ObservationRecord> = {};
    (observationsData || []).forEach((obs: ObservationRecord) => {
      if (obs.indicator_id) observationsMap[obs.indicator_id] = obs;
    });

    // 6. Fetch summary
    const { data: summaryData, error: summaryErr } = await supabase
      .from("student_hpc_summary")
      .select("*")
      .eq("preschool_id", preschoolId)
      .eq("student_id", studentId)
      .eq("academic_term_id", academicTermId)
      .maybeSingle();

    if (summaryErr) {
      console.error("HPC Summary error:", summaryErr);
    }

    // 7. Assemble domain-wise assessment data
    const assessment_data_by_area: AssessmentAreaForHPC[] = domainsData.map((domain: HPCDomain) => ({
      area_id: domain.domain_id,
      name: domain.name,
      domain: domain.name,
      outcomes_with_assessments: (domain.hpc_indicators || []).map((indicator: HPCIndicator) => {
        const obs = observationsMap[indicator.indicator_id];
        const assessments: AssessmentRecordForHPC[] = obs
          ? [
              {
                assessment_id: obs.observation_id,
                assessment_date: obs.observation_date,
                rating_scale_value: obs.scale?.name ?? null,
                qualitative_remarks: obs.qualitative_notes ?? "",
              },
            ]
          : [];

        return {
          outcome_id: indicator.indicator_id,
          outcome_description: indicator.name,
          assessments,
        };
      }),
      overall_area_remarks: null,
    }));

    // 8. Return final HPC profile
    return {
      student_id: studentId,
      student_name: `${studentInfo.first_name ?? ""} ${studentInfo.last_name ?? ""}`.trim(),
      class_name: `${studentInfo.class?.name ?? ""} ${studentInfo.class?.section ?? ""}`.trim(),
      academic_year_name: termInfo.academic_year?.year_name ?? "N/A",
      term: termInfo.name,
      assessment_data_by_area,
      summary: {
        overall_teacher_summary: summaryData?.teacher_comments ?? null,
        overall_strengths: summaryData?.overall_strengths ?? null,
        overall_areas_for_development: summaryData?.areas_for_development ?? null,
      },
      overall_teacher_summary: summaryData?.teacher_comments ?? null,
      overall_strengths: summaryData?.overall_strengths ?? null,
      overall_areas_for_development: summaryData?.areas_for_development ?? null,
      hpc_status: (summaryData?.status as StudentHPCData["hpc_status"]) ?? "Draft",
      generated_date: summaryData?.generated_on ?? null,
      class_id_for_summary: summaryData?.class_id ?? null,
    };
  } catch (e) {
    console.error(
      `UNEXPECTED ERROR in getStudentHpcProfileDataByTerm for student ${studentId}, term ${academicTermId}:`,
      e
    );
    return null;
  }
}
