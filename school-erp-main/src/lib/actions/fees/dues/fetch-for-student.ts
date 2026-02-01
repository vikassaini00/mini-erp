// src/lib/actions/fees/dues/fetch-for-student.ts

"use server";
import { createClient } from "@/lib/supabase/server";
import { isValidUUID } from "../utils";
// This import now correctly pulls in the derived type
import type { StudentFeeDueItem } from "@/lib/types/feeTypes";

export async function fetchDuesForStudentAction(studentId: string): Promise<StudentFeeDueItem[]> {
  if (!isValidUUID(studentId)) {
    console.error("Invalid studentId provided:", studentId);
    return [];
  }
  const supabase = await createClient();

  const { data, error } = await supabase.rpc('calculate_student_fees_v2', {
    p_student_id: studentId
  });

  if (error) {
    console.error(`Error fetching fee dues for student ${studentId} via RPC:`, error.message);
    return [];
  }

  // ✅ No 'as' cast needed!
  // TypeScript correctly infers that `data` is of type `StudentFeeDueItem[] | null`.
  return data || [];
}