"use server";

import { createClient } from "@/lib/supabase/server";
// ✅ Import the specific types needed for this action
import type { FeeStructureFormData} from "@/lib/types/feeTypes";

/**
 * Fetches a single fee structure and its related items and class mappings,
 * then transforms it into the shape required by the FeeStructureForm.
 * This is a read-only operation.
 *
 * @param structureId The UUID of the fee structure to fetch.
 * @returns A promise that resolves to the formatted data for the form, or null if not found.
 */
export async function fetchFeeStructureForEdit(
  structureId: string
): Promise<Partial<FeeStructureFormData> | null> {
  // ✅ FIX 1: The createClient() call is synchronous.
  const supabase = await createClient();

  // Query to fetch the structure and its related data in one go.
  const { data: rawData, error } = await supabase
    .from("fee_structures")
    .select(`
      fee_structure_id,
      preschool_id,
      name,
      description,
      is_active,
      academic_year_id,
      items:fee_structure_items(item_id, fee_type_id, amount),
      classes:fee_structure_class_map(class_id)
    `)
    .eq("fee_structure_id", structureId)
    .single();

  if (error || !rawData) {
    console.error("Error fetching fee structure for edit:", error?.message);
    return null;
  }

  // ✅ FIX 2: Correctly transform the raw database data into the shape
  // that your `FeeStructureForm` client component expects.
  const formattedData: Partial<FeeStructureFormData> = {
    fee_structure_id: rawData.fee_structure_id,
    preschool_id: rawData.preschool_id,
    name: rawData.name,
    description: rawData.description || "",
    academic_year_id: rawData.academic_year_id,
    is_active: rawData.is_active ?? true,
    
    // Map the nested 'items' array. The `id` is the database's `item_id`.
    items: (rawData.items || []).map((item) => ({
      id: item.item_id, // Map database `item_id` to form's `id`
      fee_type_id: item.fee_type_id,
      amount: item.amount,
    })),

    // Map the nested 'classes' array to a simple array of strings (class IDs).
    applied_class_ids: (rawData.classes || []).map((c) => c.class_id),
  };

  return formattedData;
}