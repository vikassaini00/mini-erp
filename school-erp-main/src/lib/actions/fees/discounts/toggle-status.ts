"use server";

import { createClient } from "@/lib/supabase/server"; // ✅ CORRECTED: Use the server client
import { revalidatePath } from "next/cache";
import { isValidUUID } from "../utils";

export async function toggleDiscountStatus(
  preschoolId: string,
  discountId: string,
  newStatus: boolean
): Promise<{ success: boolean; error?: string }> {
  if (!isValidUUID(preschoolId) || !isValidUUID(discountId)) {
    return { success: false, error: "Invalid ID provided." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("discounts")
    .update({ is_active: newStatus, updated_at: new Date().toISOString() })
    .eq("discount_id", discountId)
    .eq("preschool_id", preschoolId);

  if (error) {
    console.error("Error toggling discount status:", error);
    return { success: false, error: "Database error: Could not update the discount." };
  }

  revalidatePath(`/${preschoolId}/fees/discounts`);
  return { success: true };
}