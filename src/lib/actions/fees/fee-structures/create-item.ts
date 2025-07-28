"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const FeeStructureItemSchema = z.object({
  fee_structure_id: z.string(),
  fee_type_id: z.string(),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  due_date_logic: z.string().optional(),
});

export async function createFeeStructureItem(input: z.infer<typeof FeeStructureItemSchema>) {
  const supabase = await createClient();
  const validated = FeeStructureItemSchema.safeParse(input);

  if (!validated.success) {
    return { error: "Invalid fee item", details: validated.error.flatten() };
  }

  const { data, error } = await supabase
    .from("fee_structure_items")
    .insert(validated.data)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  return { data };
}
