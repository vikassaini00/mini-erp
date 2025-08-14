// src/lib/types/hpcTypes.ts
import type { ZodIssue } from "zod";
import type { Tables } from './database.types';


export type HpcObservation = Tables<'student_hpc_observations'>;
export type HpcIndicator = Tables<'hpc_indicators'>;
export type HpcScale = Tables<'hpc_observation_scales'>;
export type HpcSummary = Tables<'hpc_reports'>;
export interface HPCPeriodOption {
  value: string; // term_id or academic_term_id
  label: string; // term_name e.g., "Term 1 (2023-2024)"
}

export type CompleteHpcDataForPdf = {
  hpcData: StudentHPCData;
  studentName: string;
  className: string;
  schoolName: string;
  schoolLogoUrl: string | null;
};
export type HpcDomain = Tables<'hpc_domains'> & {
  indicators: HpcIndicator[];
};

export type HpcReport = Tables<'hpc_reports'>;

export interface EnrichedAssessment {
  assessment_id: string; // observation_id
  assessment_date: string;
  qualitative_remarks: string;
  rating_scale_value: string | null;
}
export interface AssessmentRecordForHPC {
  assessment_id: string; // Could be observation_id
  assessment_date: string;
  rating_scale_value?: string | null;
  qualitative_remarks: string;
}
// src/lib/types/hpcTypes.ts
export interface HPCStudentShortDetails {
  student_id: string;
  name: string;
  class_name?: string;
  class_id?: string; // Optional if not available
}


export interface OutcomeWithAssessments {
  outcome_id: string; // indicator_id
  outcome_description: string; // indicator_name or outcome description
  assessments: AssessmentRecordForHPC[];
}

export interface AssessmentAreaForHPC {
  area_id: string; // domain_id
  name: string;
  domain?: string; // Optional if name is domain name
  outcomes_with_assessments: OutcomeWithAssessments[];
  overall_area_remarks?: string | null;
}

export interface StudentHPCData {
  student_id: string;
  term_id: string;
  term: string; // Term name
  academic_year_name: string;
  hpc_status: 'Draft' | 'Published'; // Simplified status
  generated_date: string | null;
  summary: {
    overall_teacher_summary: string | null;
    overall_strengths: string | null;
    overall_areas_for_development: string | null;
  } | null;
  assessment_data_by_area: AssessmentDataByArea[];
}

export interface AssessmentDataByArea {
  area_id: string;
  name: string; // The area name
  domain: string | null;
  outcomes_with_assessments: OutcomeWithAssessments[];
}
export interface StudentHpcObservationData {
  observation_id?: string;
  preschool_id: string;
  student_id: string;
  class_id: string;
  academic_term_id: string;
  indicator_id: string;
  observation_date: string;
  observed_level_scale_id?: string | null;
  qualitative_notes: string;
  evidence_media_urls?: string[] | null;
  observed_by_staff_id: string;
  // Joined fields
  scale_name?: string;
  scale_color?: string;
  observer_name?: string;
}

export type HpcObservationFormState = {
    message?: string | null;
    errors?: ZodIssue[]; // Or a simpler error type
    fieldErrors?: { [key: string]: string[] | undefined };
    success: boolean;
    observation?: StudentHpcObservationData | null;
};

export interface HpcObservationScale {
  scale_id: string;
  name: string;
  colorCode?: string;
}

// Path: src/lib/types/hpc.ts

// The complete data structure needed to generate a single HPC report.
// This is the object your main data-fetching action should return.
export interface HPCData {
  student_name: string;
  class_name: string;
  term: string;
  academic_year_name: string;
  hpc_status: 'Draft' | 'Finalized' | 'Published';
  generated_date: string | null;
  overall_strengths: string | null;
  overall_areas_for_development: string | null;
  overall_teacher_summary: string | null;
  assessment_data_by_area: {
    name: string; // e.g., "Cognitive Development"
    domain: string; // e.g., "Foundational"
    outcomes_with_assessments: {
      outcome_description: string;
      assessments: {
        qualitative_remarks: string;
        rating_scale_value: string | null;
        assessment_date: string;
      }[];
    }[];
  }[];
}

// The shape of basic school details needed for the header
export interface SchoolDetailsForPDF {
    name: string;
    logo_url: string | null;
}
export interface HPCIndicator {
  indicator_id: string;
  name: string;
  description?: string;
  sequence_order?: number;
}

export interface HPCDomain {
  domain_id: string;
  name: string;
  description?: string;
  hpc_indicators: HPCIndicator[];
}

export interface ObservationRecord {
  observation_id: string;
  indicator_id: string;
  observation_date: string;
  qualitative_notes: string | null;
  scale: { name: string; color_code: string } | null;
}

export type FinalizeHPCFormState = {
  success: boolean;
  message?: string; // Optional for initial state
  errors?: {
    // Zod's fieldErrors
    class_id?: string[];
    overall_teacher_summary?: string[];
    overall_strengths?: string[];
    overall_areas_for_development?: string[];
    // You can add a general form error if the action throws one
    _form?: string[];
  };
};