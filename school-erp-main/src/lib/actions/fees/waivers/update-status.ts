"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { isValidUUID } from "../utils"; // Adjust path if necessary

// A generic return type for our actions
type ActionResult = {
  success: boolean;
  error?: string;
};

/**
 * Approves a pending waiver request. This action will:
 * 1. Update the waiver request status to 'Approved'.
 * 2. Find the associated fee due and apply the waived amount as a discount.
 * 3. Revalidate paths to update the UI.
 */
export async function approveWaiver(preschoolId: string, requestId: string): Promise<ActionResult> {
  if (!isValidUUID(preschoolId) || !isValidUUID(requestId)) {
    return { success: false, error: "Invalid ID provided." };
  }

  const supabase = await createClient();
  
  // First, fetch the waiver to get the due_id and ensure it's pending.
  // CRITICAL FIX: Add a type assertion here to tell TypeScript the exact shape
  // of the `student_fee_dues` relationship as an array.
  const { data: waiver, error: fetchError } = await supabase
    .from('waiver_requests')
    .select(`
        due_id, 
        student_fee_dues (original_amount_due, balance_amount)
    `)
    .eq('request_id', requestId)
    .eq('status', 'pending')
    .single(); // We expect a single waiver request.

  if (fetchError || !waiver) {
    console.error("Error fetching waiver for approval:", fetchError?.message || "Waiver not found or not pending.");
    return { success: false, error: "Waiver request not found or is not pending." };
  }
  
  const dueId = waiver.due_id;
  
  // --- THE FIX IS HERE ---
  // Safely access the first element of the student_fee_dues array.
  // This is because Supabase returns related objects as arrays, even for 1-1.
  const feeDueDetails = waiver.student_fee_dues?.[0]; // Access the first element
  
  if (!feeDueDetails) {
      console.error("No associated fee due found for waiver ID:", requestId);
      return { success: false, error: "No associated fee due found for this waiver." };
  }

  // The amount to waive is the original full amount of the due.
  const amountToWaive = feeDueDetails.original_amount_due || 0; // Now safe to access

  // Use an RPC function for a transaction to ensure data integrity
  const { error: rpcError } = await supabase.rpc('process_waiver_approval', {
      p_request_id: requestId,
      p_due_id: dueId,
      p_waive_amount: amountToWaive
  });

  if (rpcError) {
      console.error("Error processing waiver approval RPC:", rpcError);
      return { success: false, error: `Database error during waiver processing: ${rpcError.message}` };
  }

  revalidatePath(`/${preschoolId}/fees/discounts`);
  // You might want to revalidate the dues page as well, as a due's status changes.
  revalidatePath(`/${preschoolId}/fees/dues`);
  return { success: true };
}

/**
 * Rejects a pending waiver request.
 */
export async function rejectWaiver(preschoolId: string, requestId: string): Promise<ActionResult> {
  if (!isValidUUID(preschoolId) || !isValidUUID(requestId)) {
    return { success: false, error: "Invalid ID provided." };
  }

  const supabase = await createClient();

  // We only update the status of the waiver request to rejected.
  const { error } = await supabase
    .from('waiver_requests')
    .update({ status: 'rejected', updated_at: new Date().toISOString() })
    .eq('request_id', requestId)
    .eq('preschool_id', preschoolId)
    .eq('status', 'pending'); // Ensure it's still pending before rejecting

  if (error) {
    console.error("Error rejecting waiver:", error);
    return { success: false, error: `Database error during waiver rejection: ${error.message}` };
  }

  revalidatePath(`/${preschoolId}/fees/discounts`);
  return { success: true };
}