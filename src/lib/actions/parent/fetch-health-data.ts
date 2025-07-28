"use server";

import { createClient } from "@/lib/supabase/server";
// FIX 1: Ensure ALL necessary types are imported from your central types file.
import type {
  ComprehensiveHealthData,
  MedicationRecord, 
  VaccinationRecord,
  ChildHealthData,
} from "@/lib/types/parentDashboardTypes";

// This local type helps define the shape of the raw data from Supabase.
// It's good practice but not strictly necessary if you use .returns<T>()
type StudentHealthInfoFromDB = {
  student_id: string;
  first_name: string;
  last_name: string;
  profile_image_url: string | null;
  allergies: string[] | null;
  dietary_restrictions: string[] | null;
  medical_conditions: string | null;
  medications: {
    medication_id: string;
    medication_name: string;
    dosage: string | null;
    frequency: string | null;
    start_date: string | null;
    end_date: string | null;
    status: 'active' | 'inactive';
  }[] | null;
  vaccinations: {
    vaccination_id: string;
    status: 'Pending' | 'Administered' | 'Skipped';
    due_date: string | null;
    vaccination_date: string | null;
    notes: string | null;
    schedule: {
      vaccine_name: string;
      dose_number: number | null; // Added dose_number
    } | null;
  }[] | null;
};

export async function fetchComprehensiveHealthDataForParent(
  studentIds: string[]
): Promise<ComprehensiveHealthData> {
  if (!studentIds || studentIds.length === 0) {
    return [];
  }
  const supabase = await createClient();

  // FIX 2: Update the .select() statement to fetch ALL required columns.
  const { data: studentsWithHealthInfo, error } = await supabase
    .from("student")
    .select(`
      student_id, 
      first_name, 
      last_name, 
      profile_image_url, 
      allergies, 
      dietary_restrictions, 
      medical_conditions,
      medications:student_medication (*),
      vaccinations:student_vaccination (
        *, 
        schedule:vaccination_schedule!inner(vaccine_name, dose_number)
      )
    `)
    .in("student_id", studentIds)
    .returns<StudentHealthInfoFromDB[]>(); // Use .returns for better type inference

  if (error) {
    console.error("❌ Supabase Error while fetching health data:", error);
    return [];
  }
  if (!studentsWithHealthInfo) {
    return [];
  }

  const formattedHealthData: ComprehensiveHealthData = studentsWithHealthInfo.map((student): ChildHealthData => {
    
    const medications: MedicationRecord[] = (student.medications || []).map((med) => ({
      medication_id: med.medication_id,
      name: med.medication_name,
      dosage: med.dosage ?? 'N/A',
      frequency: med.frequency ?? 'N/A',
      start_date: med.start_date ?? 'N/A',
      end_date: med.end_date ?? null,
      status: med.status.toLowerCase() as MedicationRecord['status'],
    }));

    const vaccinations: VaccinationRecord[] = (student.vaccinations || []).map((vac) => {
      let appStatus: VaccinationRecord['status'] = 'upcoming';
      if (vac.status === 'Administered') {
        appStatus = 'completed';
      } else if (vac.status === 'Skipped') {
        appStatus = 'skipped';
      } else if (vac.status === 'Pending' && vac.due_date && new Date(vac.due_date) < new Date()) {
        appStatus = 'overdue';
      }
      
      return {
        vaccination_id: vac.vaccination_id,
        vaccine_name: vac.schedule?.vaccine_name || "Unknown Vaccine",
        status: appStatus,
        due_date: vac.due_date ?? 'N/A',
        administered_on: vac.vaccination_date ?? null,
        notes_by_parent: vac.notes ?? null,
        // Match property names from the type definition
        vaccination_date: vac.vaccination_date,
        dose_number: vac.schedule?.dose_number ?? null, 
      };
    });

    // FIX 3: Ensure the returned object includes ALL properties required by ChildHealthData.
    return {
      student_id: student.student_id,
      first_name: student.first_name,
      last_name: student.last_name,
      profile_image_url: student.profile_image_url,
      allergies: student.allergies || [],
      dietary_restrictions: student.dietary_restrictions || [],
      medical_conditions: student.medical_conditions,
      medications,
      vaccinations,
    };
  });

  return formattedHealthData;
}