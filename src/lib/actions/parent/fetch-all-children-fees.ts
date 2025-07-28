// File: src/lib/actions/parent/fetch-all-children-fees.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { type Database } from "@/lib/types/database.types";
import type { FeeDetailsForParent, ParentFeeSummary, ParentFeeDueItem } from "@/lib/types/parentTypes";

type StudentFeeRpcResult = Database['public']['Functions']['calculate_student_fees_v2']['Returns'][0];

export async function fetchAllChildrenFeeDetails(parentId: string): Promise<FeeDetailsForParent[]> {
  const supabase = await createClient();

  // The query remains the same, with the !inner hint
  const { data: children, error: childError } = await supabase
    .from("student_parent")
    .select("student_id, student:student_id!inner(first_name, last_name)")
    .eq("parent_id", parentId);

  if (childError || !children) {
    console.error("Error fetching children for parent:", childError?.message);
    return [];
  }

  const feeDetailsList: FeeDetailsForParent[] = [];

  for (const child of children) {
    const studentId = child.student_id;
    
    // ✅ THE GUARANTEED FIX IS HERE:
    // We acknowledge that TypeScript thinks `child.student` is an array.
    // We safely access the first element `[0]` to get the student object.
    const studentInfo = Array.isArray(child.student) ? child.student[0] : child.student;
    
    // This line will now be type-safe.
    const studentName = studentInfo ? `${studentInfo.first_name} ${studentInfo.last_name}`.trim() : 'Unknown Child';

    // The rest of the function is correct and remains the same.
    const { data: rpcDues, error: feeError } = await supabase.rpc(
      "calculate_student_fees_v2",
      { p_student_id: studentId }
    );

    if (feeError) {
      console.error(`Error fetching fee ledger for student ${studentId}:`, feeError.message);
      continue;
    }

    const dues: ParentFeeDueItem[] = (rpcDues || []).map((due: StudentFeeRpcResult) => ({
      due_id: due.due_id,
      description: due.description,
      due_date: due.due_date,
      status: due.status as ParentFeeDueItem['status'],
      original_paisa: due.original_paisa,
      discount_paisa: due.discount_paisa,
      late_fee_paisa: due.late_fee_paisa,
      payable_paisa: due.payable_paisa,
      paid_paisa: due.paid_paisa,
      balance_paisa: due.balance_paisa,
    }));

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

    feeDetailsList.push({
      student_id: studentId,
      student_name: studentName,
      summary,
      dues,
    });
  }

  return feeDetailsList;
}