// src/lib/actions/fee-structures/upsert.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

interface UpsertFeeStructurePayload {
  fee_structure_id?: string;
  preschool_id: string;
  name: string;
  description?: string;
  academic_year_id?: string;
  is_active: boolean;
  items: {
    fee_type_id: string;
    amount: string;
  }[];
}

export async function upsertFeeStructureAction(payload: UpsertFeeStructurePayload) {
  const supabase = await createClient();

  // 1. Upsert the fee structure
  const { data: structureData, error: structureError } = await supabase
    .from("fee_structures")
    .upsert({
      fee_structure_id: payload.fee_structure_id,
      preschool_id: payload.preschool_id,
      name: payload.name,
      description: payload.description,
      academic_year_id: payload.academic_year_id,
      is_active: payload.is_active,
    }, { onConflict: "fee_structure_id" })
    .select()
    .single();

  if (structureError || !structureData) {
    throw new Error("Failed to save fee structure");
  }

  const structureId = structureData.fee_structure_id;

  // 2. Delete existing items (on update)
  await supabase
    .from("fee_structure_items")
    .delete()
    .eq("fee_structure_id", structureId);

  // 3. Insert updated items
  const itemRows = payload.items.map((item) => ({
    fee_structure_id: structureId,
    fee_type_id: item.fee_type_id,
    amount: item.amount,
  }));

  const { error: itemInsertError } = await supabase
    .from("fee_structure_items")
    .insert(itemRows);

  if (itemInsertError) {
    throw new Error("Failed to save fee structure items");
  }

  // 4. Done: Revalidate and redirect
  revalidatePath(`/${payload.preschool_id}/fees/structures`);
  redirect(`/${payload.preschool_id}/fees/structures`);
}
