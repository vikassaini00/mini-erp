// File: src/lib/actions/fees/payments/fetch-history.ts

"use server";

import { createClient } from "@/lib/supabase/server";
// We no longer need StudentPaymentItem if AdminPaymentHistoryItem can serve both roles.
import type { AdminPaymentHistoryItem } from "@/lib/types/feeTypes";
import { isValidUUID } from "../utils";

const PAGE_SIZE = 15; // Define page size once

interface FetchHistoryParams {
  preschoolId: string;
  query?: string;
  classId?: string;
  paymentMode?: string; // This parameter wasn't being used, but we keep it for the interface
  page?: number;
  limit?: number;
}

interface FetchHistoryResult {
  payments: AdminPaymentHistoryItem[];
  totalCount: number;
}

// 1. Admin full payment history
export async function fetchFullPaymentHistory({
  preschoolId,
  query,
  classId,
  page = 1,
  limit = PAGE_SIZE,
}: FetchHistoryParams): Promise<FetchHistoryResult> {
  if (!isValidUUID(preschoolId)) return { payments: [], totalCount: 0 };

  const supabase = await createClient();
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  // The RPC call is correct, but we need to handle the count properly.
  // Supabase RPCs with range don't return a total count. A second query is needed for accurate pagination.
  const rpcQuery = supabase
    .rpc("get_payment_history_with_joins", {
      p_preschool_id: preschoolId,
      p_class_id: classId || undefined,
      p_search_query: query || undefined,
    });

  const { data, error } = await rpcQuery.range(from, to);
  
  // For accurate total count, we need to get the full result count without range.
  // Note: This can be optimized further if performance is an issue.
  const { data: allData, error: countError } = await rpcQuery;
  const totalCount = allData?.length || 0;

  if (error || countError) {
    console.error("[fetchFullPaymentHistory] Supabase error:", error?.message || countError?.message);
    return { payments: [], totalCount: 0 };
  }

  return {
    payments: (data as AdminPaymentHistoryItem[]) || [],
    totalCount: totalCount,
  };
}

// 2. Student-specific payment list
export async function fetchPaymentsForStudent(
  studentId: string
): Promise<AdminPaymentHistoryItem[]> {
  if (!isValidUUID(studentId)) return [];

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("payments")
    .select(`
        payment_id,
        receipt_number,
        student_id,
        payment_date,
        amount_paid_paisa,
        payment_mode,
        transaction_reference,
        remarks,
        staff:recorded_by_staff_id!inner(first_name, last_name)
    `)
    .eq("student_id", studentId)
    .order("payment_date", { ascending: false });

  if (error) {
    console.error(`[fetchPaymentsForStudent] Error:`, error.message);
    return [];
  }

  // The mapping logic is now corrected to handle the type as an array.
  return (data || []).map(p => {
    // ✅ THE FIX IS HERE: We safely access the first element of the 'staff' array.
    // `p.staff?.[0]` gets the first staff object from the array, if it exists.
    const staffMember = Array.isArray(p.staff) ? p.staff[0] : p.staff;

    return {
      payment_id: p.payment_id,
      receipt_number: p.receipt_number,
      student_id: p.student_id,
      student_name: '', // Not needed in this context
      class_name: null, // Not needed in this context
      amount_paid_paisa: p.amount_paid_paisa,
      payment_date: p.payment_date,
      payment_mode: p.payment_mode,
      transaction_reference: p.transaction_reference,
      // This line is now type-safe and handles all cases (null, empty array, or object)
      recorded_by: `${staffMember?.first_name || ''} ${staffMember?.last_name || ''}`.trim() || 'N/A',
    };
  });
}