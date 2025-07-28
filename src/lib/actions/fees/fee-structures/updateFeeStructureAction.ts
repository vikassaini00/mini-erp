"use server";

import { createClient } from "@/lib/supabase/server";
import type { FeeStructureFormData } from "@/components/admin/fees/FeeStructureForm";

export async function updateFeeStructureAction(
  feeStructureId: string,
  formData: FeeStructureFormData
) {
  const supabase = await createClient();

  const { items, applied_class_ids, ...structureData } = formData;

  // 1. Update fee_structures table
  const { error: updateError } = await supabase
    .from("fee_structures")
    .update(structureData)
    .eq("fee_structure_id", feeStructureId);

  if (updateError) return { success: false, error: updateError.message };

  // 2. Delete old items
  const { error: deleteItemsError } = await supabase
    .from("fee_structure_items")
    .delete()
    .eq("fee_structure_id", feeStructureId);

  if (deleteItemsError)
    return { success: false, error: deleteItemsError.message };

  // 3. Insert updated items
  const itemInserts = items.map((item) => ({
    fee_structure_id: feeStructureId,
    fee_type_id: item.fee_type_id,
    amount: item.amount,
    due_date_logic: item.due_date_logic || null,
  }));

  const { error: insertItemsError } = await supabase
    .from("fee_structure_items")
    .insert(itemInserts);

  if (insertItemsError)
    return { success: false, error: insertItemsError.message };

  // 4. ✅ Update applied_class_ids mapping if applicable
  if (applied_class_ids && applied_class_ids.length > 0) {
    // Remove previous mappings
    const { error: deleteMappingsError } = await supabase
      .from("fee_structure_class_mappings")
      .delete()
      .eq("fee_structure_id", feeStructureId);

    if (deleteMappingsError)
      return { success: false, error: deleteMappingsError.message };

    // Insert new mappings
    const mappingInserts = applied_class_ids.map((class_id) => ({
      fee_structure_id: feeStructureId,
      class_id,
    }));

    const { error: insertMappingsError } = await supabase
      .from("fee_structure_class_mappings")
      .insert(mappingInserts);

    if (insertMappingsError)
      return { success: false, error: insertMappingsError.message };
  }

  return { success: true };
}
