"use server";
import { createClient as createActionClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { UpdateApplicationDetailsSchema } from "@/lib/schemas/admissionSchemas";

type UpdateApplicationState = {
  success: boolean;
  message: string;
};


export async function updateApplicationDetails(
  prevState: UpdateApplicationState,
  formData: FormData
): Promise<{ success: boolean; message: string; }> {
  const validatedFields = UpdateApplicationDetailsSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return { success: false, message: "Invalid data provided." };
  }

  const { admissionId, preschoolId, ...dataToUpdate } = validatedFields.data;

  if (dataToUpdate.interview_date === '') dataToUpdate.interview_date = null;

  const supabase = await createActionClient();
  const { error } = await supabase
    .from('admission')
    .update(dataToUpdate)
    .eq('admission_id', admissionId)
    .eq('preschool_id', preschoolId);

  if (error) {
    console.error("Error updating application details:", error);
    return { success: false, message: "Database update failed." };
  }
  
  revalidatePath(`/${preschoolId}/admissions/${admissionId}`);
  return { success: true, message: "Application details updated successfully." };
}