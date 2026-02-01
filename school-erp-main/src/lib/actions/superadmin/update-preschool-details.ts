"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const UpdatePreschoolSchema = z.object({
  name: z.string().min(1, "Name is required."),
  status: z.enum(['active', 'trial', 'suspended', 'pending_setup', 'inactive']),
  subdomain: z.string().optional(),
});

export async function updatePreschoolDetails(
  preschoolId: string,
  formData: { name: string; status: string; subdomain?: string }
) {
  const supabase = await createClient();
  
  const validatedFields = UpdatePreschoolSchema.safeParse(formData);

  if (!validatedFields.success) {
    return { success: false, message: "Validation failed.", errors: validatedFields.error.flatten().fieldErrors };
  }
  
  const { error } = await supabase
    .from('preschools')
    .update({
      name: validatedFields.data.name,
      status: validatedFields.data.status,
      subdomain: validatedFields.data.subdomain,
      updated_at: new Date().toISOString(),
    })
    .eq('preschool_id', preschoolId);

  if (error) {
    console.error("Error updating preschool:", error);
    return { success: false, message: "Database update failed." };
  }

  revalidatePath(`/preschool/${preschoolId}`);
  return { success: true, message: "Preschool details updated successfully." };
}