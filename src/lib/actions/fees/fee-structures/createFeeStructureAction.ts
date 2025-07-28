"use server";

import { createClient } from "@/lib/supabase/server";
import type { FeeStructureFormData } from "@/components/admin/fees/FeeStructureForm";

export async function createFeeStructureAction(formData: FeeStructureFormData) {
  const supabase = await createClient();

  const { items, applied_class_ids, ...structureData } = formData;

  const { data: structure, error } = await supabase
    .from("fee_structures")
    .insert([structureData])
    .select()
    .single();

  if (error) return { success: false, error: error.message };

  const fee_structure_id = structure.fee_structure_id;

  // Insert fee structure items
  const itemInserts = items.map((item) => ({
    fee_structure_id,
    fee_type_id: item.fee_type_id,
    amount: item.amount,
    due_date_logic: item.due_date_logic || null,
  }));

  const { error: itemsError } = await supabase
    .from("fee_structure_items")
    .insert(itemInserts);

  if (itemsError) return { success: false, error: itemsError.message };

  // ✅ Insert applied_class_ids into a mapping table
  if (applied_class_ids?.length) {
    const mappings = applied_class_ids.map((class_id) => ({
      fee_structure_id,
      class_id,
    }));

    const { error: mappingError } = await supabase
      .from("fee_structure_class_mappings")
      .insert(mappings);

    if (mappingError) return { success: false, error: mappingError.message };
  }

  return { success: true };
}
