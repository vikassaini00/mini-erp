// File: src/lib/actions/fees/payments/create.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidateFeePaths } from "../utils";
import { type FeeDueForPayment } from "@/lib/types/feeTypes";

// This is the correct input type for the action, using paisa.
type ManualPaymentInput = {
  preschoolId: string;
  studentId: string;
  amountPaidPaisa: number;
  paymentMode: string;
  transactionReference: string | null;
  allocations: { due_id: string; allocated_amount_paisa: number }[];
};

type PaymentActionResult = {
  success: boolean;
  message: string;
  receiptNumber?: string | null;
};

// This function is correct.
export async function getStudentDuesForPayment(
  preschoolId: string,
  studentId: string
): Promise<FeeDueForPayment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_dues_for_payment", {
    p_preschool_id: preschoolId,
    p_student_id: studentId,
  });

  if (error) {
    console.error("Error calling RPC get_dues_for_payment:", error.message);
    throw new Error("Could not fetch student dues.");
  }

  return data || [];
}


// This is the function that needs to be fixed.
export async function recordManualPaymentAction(
  input: ManualPaymentInput
): Promise<PaymentActionResult> {
  const supabase = await createClient();

  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, message: "Authentication error: User not found." };
    }

    // ✅ THE FIX IS HERE: We now pass the paisa values directly to the RPC
    // and use the correct `_paisa` parameter names.
    const { data: rpcData, error: rpcError } = await supabase.rpc("record_manual_payment_with_allocations", {
      p_preschool_id: input.preschoolId,
      p_student_id: input.studentId,
      p_amount_paid_paisa: input.amountPaidPaisa, // No division, correct name
      p_payment_mode: input.paymentMode,
      p_transaction_reference: input.transactionReference,
      p_allocations: input.allocations, // Pass the array directly, no mapping/division
      p_recorded_by_user_id: user.id,
    });

    if (rpcError) {
      console.error("[RPC_ERROR] record_manual_payment_with_allocations:", rpcError.message);
      return { success: false, message: `Database error: ${rpcError.message}` };
    }

    const receiptNumber = rpcData?.[0]?.receipt_number ?? null;
    if (!receiptNumber) {
      return { success: false, message: "Payment recorded, but failed to generate a receipt number." };
    }
    
    revalidateFeePaths(input.preschoolId, input.studentId);
    return { success: true, message: "Payment recorded successfully", receiptNumber };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
    console.error("[SERVER_ERROR] recordManualPayment:", errorMessage);
    return { success: false, message: "An unexpected server error occurred." };
  }
}