"use server";

import { createClient } from "@/lib/supabase/server";

/**
 * Deletes a fee structure by ID, cascading to related fee_structure_items.
 */
export async function deleteFeeStructureAction(
  preschoolId: string,
  feeStructureId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Step 1: Check if the fee structure belongs to the preschool
  const { data: structure, error: fetchError } = await supabase
    .from("fee_structures")
    .select("fee_structure_id")
    .eq("preschool_id", preschoolId)
    .eq("fee_structure_id", feeStructureId)
    .single();

  if (fetchError || !structure) {
    return { success: false, error: "Fee structure not found or access denied." };
  }

  // Step 2: Delete the fee structure (CASCADE handles items)
  const { error: deleteError } = await supabase
    .from("fee_structures")
    .delete()
    .eq("fee_structure_id", feeStructureId);

  if (deleteError) {
    console.error("Delete fee structure error:", deleteError);
    return { success: false, error: "Failed to delete fee structure." };
  }

  return { success: true };
}
