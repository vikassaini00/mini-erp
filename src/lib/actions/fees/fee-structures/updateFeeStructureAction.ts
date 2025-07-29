"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { FeeStructureFormData } from "@/lib/types/feeTypes"; // Assuming this type is correct

export async function updateFeeStructureAction(
  preschoolId: string, // It's good practice to pass this for revalidation and security
  feeStructureId: string,
  formData: FeeStructureFormData
): Promise<{ success: boolean; message?: string }> {
  // ✅ FIX 1: Use the synchronous createClient
  const supabase = await createClient();

  const { items, applied_class_ids, ...structureData } = formData;

  try {
    // --- DATABASE TRANSACTION (Conceptual) ---
    // For a complex multi-step operation like this, wrapping it in a single RPC 
    // function (a database transaction) is the most robust solution.
    // For now, we will execute the steps sequentially.

    // 1. Update the main fee_structures table
    const { error: updateError } = await supabase
      .from("fee_structures")
      .update(structureData)
      .eq("fee_structure_id", feeStructureId);

    if (updateError) throw new Error(`Failed to update structure: ${updateError.message}`);

    // 2. Delete all old items associated with this structure
    const { error: deleteItemsError } = await supabase
      .from("fee_structure_items")
      .delete()
      .eq("fee_structure_id", feeStructureId);

    if (deleteItemsError) throw new Error(`Failed to clear old items: ${deleteItemsError.message}`);

    // 3. Insert the new/updated items
    if (items && items.length > 0) {
        const itemInserts = items.map((item) => ({
            fee_structure_id: feeStructureId,
            fee_type_id: item.fee_type_id,
            amount: item.amount,
            due_date_logic: item.due_date_logic || null,
        }));
        const { error: insertItemsError } = await supabase
            .from("fee_structure_items")
            .insert(itemInserts);
        if (insertItemsError) throw new Error(`Failed to insert new items: ${insertItemsError.message}`);
    }

    // 4. Update the class mappings
    if (applied_class_ids) {
        // First, remove all existing mappings for this structure
        const { error: deleteMapError } = await supabase
            .from("fee_structure_class_map") // ✅ FIX 2: Correct table name
            .delete()
            .eq("fee_structure_id", feeStructureId);

        if (deleteMapError) throw new Error(`Failed to clear old class mappings: ${deleteMapError.message}`);
        
        // Then, insert the new mappings if there are any
        if (applied_class_ids.length > 0) {
            const mappingInserts = applied_class_ids.map((class_id) => ({
                fee_structure_id: feeStructureId,
                class_id,
            }));
            const { error: insertMapError } = await supabase
                .from("fee_structure_class_map") // ✅ FIX 2: Correct table name
                .insert(mappingInserts);

            if (insertMapError) throw new Error(`Failed to insert new class mappings: ${insertMapError.message}`);
        }
    }

    // 5. Revalidate paths to show updated data
    revalidatePath(`/${preschoolId}/fees/structures`);
    revalidatePath(`/${preschoolId}/fees/structures/${feeStructureId}/edit`);

    return { success: true, message: "Fee structure updated successfully!" };

  } catch (error: any) {
    return { success: false, message: error.message || "An unexpected error occurred." };
  }
}