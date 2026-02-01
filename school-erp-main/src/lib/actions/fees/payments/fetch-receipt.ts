// File: src/lib/actions/fees/payments/fetch-receipt.ts

"use server";
import { createClient } from "@/lib/supabase/server";
import type { ReceiptPayment } from "@/lib/types/feeTypes";

export async function getPaymentReceiptById(id: string): Promise<ReceiptPayment | null> {
  const supabase = await createClient();
  
  // ✅ THE FIX: Call the NEW function name 'get_payment_receipt_data'.
  const { data, error } = await supabase
    .rpc('get_payment_receipt_data_1', { p_id: id })
    .single();

  if (error) {
    console.error(`[getPaymentReceiptById] Error fetching for ID "${id}":`, error.message);
    return null;
  }

  // The JSON returned by the RPC should match the ReceiptPayment type.
  return data as ReceiptPayment | null;
}