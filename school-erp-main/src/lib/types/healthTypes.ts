// src/lib/types/healthTypes.ts

// Summary data for the health dashboard
export interface HealthDashboardData {
  preschoolId: string;
  alertsCount: number;
  dueVaccinations: number;
  medicationsToday: number;
  dietaryNeedsCount: number;
}


// Immunization related types
export interface ImmunizationRecord {
  vaccination_id: string;
  student_id: string;
  student_name: string;
  vaccine_name: string;
  due_date: string;
  status: 'Due' | 'Overdue' | 'Completed';
}

export interface DueVaccination {
  vaccination_id: string;
  status: 'upcoming' | 'overdue';
  due_date: string;
  student_id: string;
  student_name: string;
  vaccine_name: string;
}

// Conditions and allergies
export interface ConditionRecord {
  health_record_id: string;
  student_id: string;
  student_name: string;
  condition_type: 'Allergy' | 'Medical Condition';
  condition_name: string;
  description: string | null;
}

// Growth analysis details for height and weight
export interface GrowthAnalysis {
  status: 'Healthy Range' | 'At Risk' | 'Underweight/Short' | 'Overweight/Tall' | 'N/A';
  percentile: string;
  recommendation: string;
  color: 'green' | 'yellow' | 'red' | 'gray';
}


// Detailed growth log entry with analysis
export interface AnalyzedGrowthLog {
  log_id: string;
  record_date: string;
  age_in_months: number;
  height_cm: number | null;
  weight_kg: number | null;
  height_analysis: GrowthAnalysis;
  weight_analysis: GrowthAnalysis;
}

// Raw growth log record without full analysis (e.g. from backend)
export interface GrowthLogRecord {
  log_id: string;
  student_id: string;
  student_name: string;
  record_date: string;
  height_cm: number | null;
  weight_kg: number | null;
  height_analysis?: {
    percentile: string;
    status: string;
    color?: 'red' | 'green' | 'yellow' | 'gray';
  };
  weight_analysis?: {
    percentile: string;
    status: string;
    color?: 'red' | 'green' | 'yellow' | 'gray';
  };
}

// Incident or first aid reports
export interface IncidentReport {
  health_record_id: string;
  incident_id: string;
  student_id: string;
  student_name: string;
  record_date: string;
  title: string;
  record_type: 'Illness' | 'Injury' | 'First Aid' | string;
}

// Props for the main Health Records Client component
export interface HealthRecordsClientProps {
  preschoolId: string;
  summaryData: {
    alertsCount: number;
    dueVaccinations: number;
    medicationsToday: number;
    dietaryNeedsCount: number;
  };
  initialImmunizationData: ImmunizationRecord[];
  initialConditionsData: ConditionRecord[];
  initialGrowthLogs: GrowthLogRecord[];
  initialIncidents: IncidentReport[];
}
