"use server";
import { createClient } from "@/lib/supabase/server";
import { isValidUUID } from "../utils";
import type { StudentFeeSummary } from "@/lib/types/feeTypes";

export async function fetchFeeSummaryForStudentAction(studentId: string): Promise<StudentFeeSummary | null> {
  if (!isValidUUID(studentId)) return null;
  const supabase = await createClient();

  // An RPC function is best here, but a query works for now.
  const { data, error } = await supabase.rpc('get_student_fee_summary', { p_student_id: studentId });

  if (error) {
    console.error(`Error fetching fee summary for student ${studentId}:`, error.message);
    return null;
  } 
  return data;
}