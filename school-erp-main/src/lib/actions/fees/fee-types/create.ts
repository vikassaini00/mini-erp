"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

// Validation schema
const FeeTypeSchema = z.object({
  preschool_id: z.string(),
  name: z.string().min(2),
  category: z.string().optional(),
  is_recurring: z.boolean().optional(),
  default_frequency: z.string().optional(),
  is_refundable: z.boolean().optional(),
  is_active: z.boolean().optional().default(true),
});

export async function createFeeType(input: z.infer<typeof FeeTypeSchema>) {
  const supabase = await createClient();
  const validated = FeeTypeSchema.safeParse(input);

  if (!validated.success) {
    return { error: "Invalid fee type data", details: validated.error.flatten() };
  }

  const { data, error } = await supabase
    .from("fee_types")
    .insert(validated.data)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  return { data };
}
