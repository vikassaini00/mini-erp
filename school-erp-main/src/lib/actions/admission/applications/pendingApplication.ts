"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// --- Action to FETCH data for the review page ---
export async function getPendingApplicationDetails(applicationId: string, preschoolId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('id', applicationId)
    .eq('preschool_id', preschoolId) // Important security check
    .single();

  if (error) {
    console.error(`Error fetching pending application ${applicationId}:`, error);
    return null;
  }
  return data;
}

// --- Zod schema for the UPDATE action ---
const updateApplicationSchema = z.object({
  child_first_name: z.string().min(1),
  child_last_name: z.string().min(1),
  target_class_id: z.string().uuid().nullable(),
  father_full_name: z.string().optional(),
  // ... include all other fields from your form
});


// --- Action to UPDATE the pending application ---
// ✅ FIX: Refactored to match the useActionState hook's required signature.
export async function updatePendingApplication(
  prevState: { success: boolean, message: string }, // Must be the first argument
  formData: FormData
): Promise<{ success: boolean, message: string }> {
  const supabase = await createClient();

  // We need to get the applicationId from the form data now
  const applicationId = formData.get('applicationId') as string;
  if (!applicationId) {
    return { success: false, message: "Application ID is missing." };
  }
  
  const rawData = Object.fromEntries(formData.entries());
  const validated = updateApplicationSchema.safeParse(rawData);
  
  if (!validated.success) {
    console.log(validated.error.flatten());
    return { success: false, message: "Validation failed. Please check the data." };
  }

  const { error } = await supabase
    .from('applications')
    .update(validated.data)
    .eq('id', applicationId);
  
  if (error) {
    return { success: false, message: `Update failed: ${error.message}` };
  }

  revalidatePath(`/[preschoolIdentifier]/(admin)/admissions/pending/${applicationId}`, 'page');
  return { success: true, message: "Application details updated successfully." };
}

// Your other actions like `approvePublicApplication` would also be in this folder.