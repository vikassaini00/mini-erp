// src/lib/actions/health/incidents/fetch-recent.ts
"use server";

import { createClient } from "@/lib/supabase/component";
import { isValidUUID } from "../utils";

export async function getRecentIncidents(preschoolId: string) {
  if (!isValidUUID(preschoolId)) return [];
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('student_health_record')
    .select(`
      health_record_id,
      record_date,
      title,
      record_type,
      student:student_id(
        student_id,
        first_name,
        last_name
      )
    `)
    .eq('preschool_id', preschoolId)
    .order('record_date', { ascending: false })
    .limit(20);

  if (error) {
    console.error("Error fetching recent incidents:", error.message);
    return [];
  }

  return (data || []).map(log => {
    // Safely get the student object from the array returned by Supabase
    const studentObject = Array.isArray(log.student) ? log.student[0] : log.student;

    return {
      health_record_id: log.health_record_id,
      student_id: studentObject?.student_id,
      student_name: `${studentObject?.first_name || ''} ${studentObject?.last_name || ''}`.trim(),
      record_date: log.record_date,
      title: log.title,
      record_type: log.record_type,
    };
  });
}