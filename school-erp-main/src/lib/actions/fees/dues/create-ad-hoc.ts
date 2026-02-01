"use server";

import { createClient as createActionClient } from "@/lib/supabase/server";
import { isValidUUID } from "../utils";
import type { AdHocFeeDueInput } from "@/lib/types/feeTypes";

export async function createAdHocFeeDueAction(
  preschoolId: string,
  input: AdHocFeeDueInput
): Promise<{ success: boolean; message: string }> {
  console.log("Ad-hoc fee input received:", input);

  if (
    !isValidUUID(preschoolId) ||
    !isValidUUID(input.studentId) ||
    !isValidUUID(input.feeTypeId)
  ) {
    return { success: false, message: "Invalid ID format" };
  }

  if (input.amount <= 0) {
    return { success: false, message: "Amount must be positive" };
  }

  const supabase = await createActionClient();

  // Verify fee type exists and is active
  const { data: feeType, error: feeTypeError } = await supabase
    .from("fee_types")
    .select("fee_type_id")
    .eq("fee_type_id", input.feeTypeId)
    .eq("is_active", true)
    .single();

  if (feeTypeError || !feeType) {
    return { success: false, message: "Invalid or inactive fee type" };
  }

  const insertPayload = {
    preschool_id: preschoolId,
    student_id: input.studentId,
    ad_hoc_fee_type_id: input.feeTypeId,
    ad_hoc_description: input.description,
    due_date: input.dueDate,
    original_amount_due: input.amount,
    status: "Due",
  };

  console.log("Insert payload:", insertPayload);

  const { data, error } = await supabase
    .from("student_fee_dues")
    .insert(insertPayload)
    .select();

  if (error) {
    console.error("Insert error:", error);
    return { success: false, message: "Insert failed: " + error.message };
  }

  console.log("Inserted data:", data);

  return { success: true, message: "Ad-hoc fee created successfully" };
}
