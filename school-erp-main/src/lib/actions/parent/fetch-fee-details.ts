// File: src/lib/actions/parent/fetch-fee-details.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { type Database } from "@/lib/types/database.types"; // Import the master Database type
// Ensure these types are correctly defined in parentTypes.ts or a central types.ts file
import type { ParentFeeSummary, ParentFeeDueItem } from "@/lib/types/parentTypes";

// This is the correct type for the data returned by the RPC function
type StudentFeeRpcResult = Database['public']['Functions']['calculate_student_fees_v2']['Returns'][0];

// The main return type for this function, assuming it wraps the summary and dues.
// Adjust this if your `ParentFeeDetails` type is different.
type FetchFeeDetailsResult = {
  summary: ParentFeeSummary;
  dues: ParentFeeDueItem[];
} | null;

export async function fetchFeeDetailsForStudent(studentId: string): Promise<FetchFeeDetailsResult> {
  const supabase = await createClient();

  // ✅ FIX #1: Instead of a complex .select(), call the correct RPC function.
  const { data: rpcDues, error: feeError } = await supabase.rpc(
    "calculate_student_fees_v2",
    { p_student_id: studentId }
  );

  if (feeError) {
    console.error(`Error fetching fee details for student ${studentId}:`, feeError.message);
    return null;
  }

  // ✅ FIX #2: Map the RPC's _paisa fields directly to your ParentFeeDueItem type.
  const dues: ParentFeeDueItem[] = (rpcDues || []).map((due: StudentFeeRpcResult) => ({
    due_id: due.due_id,
    description: due.description,
    due_date: due.due_date,
    status: due.status as ParentFeeDueItem['status'], // Cast the status
    original_paisa: due.original_paisa,
    discount_paisa: due.discount_paisa,
    late_fee_paisa: due.late_fee_paisa,
    payable_paisa: due.payable_paisa,
    paid_paisa: due.paid_paisa,
    balance_paisa: due.balance_paisa,
  }));

  // ✅ FIX #3: The summary calculation now uses the correct _paisa properties.
  const summary: ParentFeeSummary = dues.reduce((acc, due) => {
    acc.total_billed_paisa += due.payable_paisa;
    acc.total_paid_paisa += due.paid_paisa;
    acc.total_outstanding_paisa += due.balance_paisa;
    acc.total_late_fees_paisa += due.late_fee_paisa;
    return acc;
  }, {
    total_billed_paisa: 0,
    total_paid_paisa: 0,
    total_outstanding_paisa: 0,
    total_late_fees_paisa: 0
  });
  
  return { summary, dues };
}