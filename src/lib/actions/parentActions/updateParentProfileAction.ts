"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

interface UpdateParentFormState {
  success: boolean;
  message: string;
}

export async function updateParentProfileAction(
  prevState: { success: boolean; message: string; },
  formData: FormData
): Promise<UpdateParentFormState> {
  const supabase = await createClient();

  const parentId = formData.get("parent_id") as string;

  const { error } = await supabase
    .from("parent")
    .update({
      first_name: formData.get("first_name") as string,
      last_name: formData.get("last_name") as string,
      email: formData.get("email") as string,
      phone_number: formData.get("phone_number") as string,
      occupation: formData.get("occupation") as string,
      is_active: formData.get("is_active") === "on",
    })
    .eq("parent_id", parentId);

  if (error) {
    return { success: false, message: `Update failed: ${error.message}` };
  }

  revalidatePath(`/admin/parents/${parentId}/profile`);
  return { success: true, message: "Parent profile updated." };
}
