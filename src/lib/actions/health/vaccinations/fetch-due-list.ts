"use server";

import { createClient } from "@/lib/supabase/component";
import { isValidUUID } from "../utils";

// Types for expected response structure
interface Student {
  student_id: string;
  first_name: string;
  last_name: string;
}

interface VaccinationSchedule {
  vaccine_name: string;
}

interface RawVaccinationRecord {
  vaccination_id: string;
  status: string;
  due_date: string;
  student: Student | Student[]; // Supabase sometimes returns array for joins
  schedule: VaccinationSchedule | VaccinationSchedule[];
}

interface ProcessedVaccinationRecord {
  vaccination_id: string;
  status: string;
  due_date: string;
  student_id: string;
  student_name: string;
  vaccine_name: string;
}

export async function getDueVaccinationsList(
  preschoolId: string
): Promise<ProcessedVaccinationRecord[]> {
  if (!isValidUUID(preschoolId)) return [];

  const supabase = await createClient();
  const today = new Date().toISOString().split("T")[0];

  const { data, error } = await supabase
    .from("student_vaccination")
    .select(`
      vaccination_id,
      status,
      due_date,
      student:student_id (
        student_id,
        first_name,
        last_name
      ),
      schedule:vaccination_schedule (
        vaccine_name
      )
    `)
    .eq("preschool_id", preschoolId)
    .in("status", ["upcoming", "overdue"])
    .lte("due_date", today)
    .order("due_date", { ascending: true });

  if (error) {
    console.error("Error fetching due vaccinations list:", error.message);
    return [];
  }

  return (data || []).map((v: RawVaccinationRecord): ProcessedVaccinationRecord => {
    const student =
      Array.isArray(v.student) && v.student.length > 0 ? v.student[0] : (v.student as Student);
    const schedule =
      Array.isArray(v.schedule) && v.schedule.length > 0 ? v.schedule[0] : (v.schedule as VaccinationSchedule);

    return {
      vaccination_id: v.vaccination_id,
      status: v.status,
      due_date: v.due_date,
      student_id: student?.student_id ?? "unknown",
      student_name: `${student?.first_name ?? ""} ${student?.last_name ?? ""}`.trim() || "Unknown Student",
      vaccine_name: schedule?.vaccine_name ?? "Unknown Vaccine",
    };
  });
}
