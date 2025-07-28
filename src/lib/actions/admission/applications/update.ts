"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const updateApplicationSchema = z.object({
  // Only include fields an admin might need to correct
  child_first_name: z.string().min(1),
  child_last_name: z.string().min(1),
  target_class_id: z.string().uuid().nullable(),
  father_full_name: z.string().optional(),
  father_contact_number: z.string().optional(),
  father_email: z.string().email().optional().or(z.literal('')),
  mother_full_name: z.string().optional(),
  mother_contact_number: z.string().optional(),
  mother_email: z.string().email().optional().or(z.literal('')),
  allergies: z.string().optional(),
  medical_conditions: z.string().optional(),
});

export async function updatePendingApplication(
  applicationId: string,
  formData: FormData
) {
  const supabase = await createClient();
  const rawData = Object.fromEntries(formData.entries());
  
  const validated = updateApplicationSchema.safeParse(rawData);
  if (!validated.success) {
    return { success: false, message: "Validation failed." };
  }

  const { error } = await supabase
    .from('applications')
    .update(validated.data)
    .eq('id', applicationId);
  
  if (error) {
    return { success: false, message: `Update failed: ${error.message}` };
  }

  revalidatePath(`/[preschoolIdentifier]/(admin)/admissions/pending/${applicationId}`, 'page');
  return { success: true, message: "Application details updated." };
}