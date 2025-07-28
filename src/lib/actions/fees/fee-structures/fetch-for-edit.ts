"use server";

import { createClient } from "@/lib/supabase/server";
// Import the type the form component expects
import type { FeeStructureFormData } from "@/components/admin/fees/FeeStructureForm";

// FIX 1: Define a type that accurately describes the raw data from Supabase.
// This includes the nested arrays for 'items' and 'classes'.
type FeeStructureFromDB = {
  fee_structure_id: string;
  preschool_id: string;
  name: string;
  description: string | null;
  academic_year_id: string | null;
  is_active: boolean;
  items: {
    item_id: string;
    fee_type_id: string;
    amount: number;
  }[]; // 'items' is an array of objects
  classes: {
    class_id: string;
  }[]; // 'classes' is an array of objects
};

// This is the real data fetching function
export async function fetchFeeStructureForEditAction(
  structureId: string
): Promise<Partial<FeeStructureFormData> | null> {
  const supabase = await createClient();

  // FIX 2: Use .single<T>() to apply our new type to the query result.
  const { data: structure, error } = await supabase
    .from("fee_structures")
    .select(`
      *,
      items:fee_structure_items ( item_id, fee_type_id, amount ),
      classes:fee_structure_class_map ( class_id )
    `)
    .eq("fee_structure_id", structureId)
    .single<FeeStructureFromDB>(); // <-- Apply the type here

  if (error || !structure) {
    console.error(`Error fetching fee structure for edit (${structureId}):`, error);
    return null;
  }

  // FIX 3: TypeScript now knows the exact type of 'item' and 'c'.
  // The "implicit any" error is gone.
  const formattedData: Partial<FeeStructureFormData> = {
    fee_structure_id: structure.fee_structure_id,
    preschool_id: structure.preschool_id,
    name: structure.name,
    description: structure.description ?? undefined,
    academic_year_id: structure.academic_year_id,
    is_active: structure.is_active,
    
    // TypeScript knows 'item' has 'item_id', 'fee_type_id', and 'amount'
    items: (structure.items || []).map((item) => ({
      id: item.item_id,
      fee_type_id: item.fee_type_id,
      amount: String(item.amount), 
    })),

    // TypeScript knows 'c' has a 'class_id' property
    applied_class_ids: (structure.classes || []).map((c) => c.class_id),
  };

  return formattedData;
}