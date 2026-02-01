"use server";

import { createClient } from "@/lib/supabase/server";
import type { StudentLedgerData } from "@/lib/types/feeTypes";
import { isValidUUID } from "../utils"; // Adjusted path assuming utils is in the parent actions folder

export async function getStudentLedger(
  preschoolId: string, // Keep preschoolId for potential future security checks
  studentId: string
): Promise<StudentLedgerData | null> {
  // 1. Validate the inputs first.
  if (!isValidUUID(preschoolId) || !isValidUUID(studentId)) {
    console.warn("Invalid UUID provided to getStudentLedger.");
    return null;
  }

  const supabase = await createClient();

  // 2. ✅ THE FIX: Make a single, efficient call to your new RPC function.
  // This function now handles fetching the student name and all financial data.
  const { data, error } = await supabase.rpc('get_student_fee_ledger', {
    p_student_id: studentId,
  });

  // 3. Handle errors from the RPC call.
  if (error) {
    console.error("Ledger Error (RPC Fetch):", error);
    return null;
  }
  
  // 4. Handle the case where the RPC returns no data (e.g., student not found).
  if (!data) {
    console.warn(`No ledger data returned for student: ${studentId}`);
    return null;
  }

  // 5. Return the data, casting it to our authoritative type.
  // No more manual merging or data manipulation is needed here.
  return data as StudentLedgerData;
}