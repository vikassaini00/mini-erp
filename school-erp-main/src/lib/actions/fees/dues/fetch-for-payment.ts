"use server";

import { createClient } from "@/lib/supabase/server";
import { type FeeDueForPayment } from "@/lib/types/feeTypes";
// ✅ STEP 1: Import the auto-generated database types.
import type { Database } from "@/lib/types/database.types"; // Adjust this path if needed

// ✅ STEP 2: Define a clear type for the data returned by our RPC function.
// This is the single source of truth for the function's output.
type CalculatedFeeDue = Database["public"]["Functions"]["calculate_student_fees_v2"]["Returns"][number];

export async function getStudentDuesForPayment(
  preschoolId: string,
  studentId: string
): Promise<FeeDueForPayment[]> {
  const supabase = await createClient();
  
  const { data, error } = await supabase.rpc('calculate_student_fees_v2', {
    p_student_id: studentId
  });

  if (error) {
    console.error("Error fetching student dues via RPC:", error);
    return [];
  }

  // ✅ STEP 3: Cast the generic `data` to our specific, strongly-typed array.
  const allDues = data as CalculatedFeeDue[];

  if (!allDues) {
    return [];
  }
  
  // ✅ STEP 4: Because `allDues` is now strongly typed, TypeScript automatically knows
  // the types for 'due', 'a', and 'b', which fixes all the errors.
  return allDues
    .filter(due => due.balance_paisa > 0)
    .map(due => ({
      due_id: due.due_id,
      fee_component_name: due.description,
      due_date: due.due_date,
      balance_paisa: parseInt(String(due.balance_paisa), 10) || 0,
    }))
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());
}