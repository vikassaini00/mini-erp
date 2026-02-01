"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

const revalidateFeePaths = (preschoolId: string) => {
    revalidatePath(`/${preschoolId}/fees/discounts`);
    revalidatePath(`/${preschoolId}/fees/dues`);
};

export async function applyDiscount(formData: FormData): Promise<{ success: boolean; message: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, message: "Authentication failed." };

  const { data: staff } = await supabase.from("staff").select("staff_id").eq("auth_user_id", user.id).single();
  if (!staff) return { success: false, message: "Could not find staff profile." };

  const rawFormData = {
    preschoolId: formData.get("preschoolId") as string,
    studentId: formData.get("studentId") as string,
    type: formData.get("type") as "Percentage" | "Fixed Amount",
    value: parseFloat(formData.get("value") as string),
    reason: formData.get("reason") as string,
    dueIdsToApply: formData.getAll("dueIds") as string[],
    scope: formData.get("scope") as string,
  };

  if (rawFormData.scope === 'specific_dues') {
      if (rawFormData.dueIdsToApply.length === 0) return { success: false, message: "Please select at least one fee due." };
      
      const { error } = await supabase.rpc("apply_discount_to_dues", {
        p_preschool_id: rawFormData.preschoolId,
        p_student_id: rawFormData.studentId,
        p_type: rawFormData.type,
        p_value: rawFormData.value,
        p_reason: rawFormData.reason,
        p_applied_to_display: `Applied to ${rawFormData.dueIdsToApply.length} specific due(s)`,
        p_applied_by_staff_id: staff.staff_id,
        p_due_ids_to_apply: rawFormData.dueIdsToApply,
        p_valid_until: null, // ✅ CORRECTED: Pass null to match RPC signature
      });

      if (error) return { success: false, message: `Database error: ${error.message}` };
      
      revalidateFeePaths(rawFormData.preschoolId);
      return { success: true, message: "Discount applied to selected dues!" };

  } else if (rawFormData.scope === 'future_dues') {
      const { error } = await supabase.from('discounts').insert({
          preschool_id: rawFormData.preschoolId,
          student_id: rawFormData.studentId,
          type: rawFormData.type,
          value: rawFormData.value,
          reason: rawFormData.reason,
          is_active: true,
          applied_by_staff_id: staff.staff_id,
          applied_to_display: 'Ongoing plan for future dues',
      });
      
      if (error) return { success: false, message: `Database error: ${error.message}` };

      revalidateFeePaths(rawFormData.preschoolId);
      return { success: true, message: "Discount plan created successfully!" };
  } else {
      return { success: false, message: "Invalid discount scope provided." };
  }
}