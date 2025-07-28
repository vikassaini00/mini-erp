"use server";

import { createClient } from "@/lib/supabase/component";
import { revalidatePath } from "next/cache";

export async function deleteClassAction(
  preschoolId: string,
  classId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const { count, error: checkErr } = await supabase
    .from("student")
    .select("*", { count: "exact", head: true })
    .eq("preschool_id", preschoolId)
    .eq("class_id", classId);

  if (checkErr) {
    return {
      success: false,
      error: "Could not verify student enrollment before deletion.",
    };
  }

  if (count && count > 0) {
    return {
      success: false,
      error: `${count} student(s) are still assigned. Please reassign them first.`,
    };
  }

  const { error } = await supabase
    .from("class")
    .delete()
    .eq("preschool_id", preschoolId)
    .eq("class_id", classId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${preschoolId}/admin/classes`);
  return { success: true };
}
