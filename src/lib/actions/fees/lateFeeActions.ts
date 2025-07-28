"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// FIX 1: Import the types from your central types file.
// Do NOT define or export them from this file.
import type { LateFeeSettings, LateFeeSettingsFormState } from "@/lib/types/feeTypes";

// This action is for fetching data and is fine as is.
export async function fetchLateFeeSettingsAction(preschoolId: string): Promise<LateFeeSettings | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("late_fee_settings")
    .select("*")
    .eq("preschool_id", preschoolId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching late fee settings:", error.message);
    return null;
  }
  return data;
}

// FIX 2: The Zod schema now includes the preschoolId from the form's hidden input.
const SettingsSchema = z.object({
  preschoolId: z.string().uuid("A valid preschool ID is required."),
  preschoolIdentifier: z.string().min(1, "A preschool identifier is required."),
  enabled: z.preprocess((val) => val === 'on' || val === true, z.boolean()),
  default_rate: z.coerce.number().min(0, "Rate cannot be negative."),
  default_grace_period: z.coerce.number().int().min(0, "Grace period must be 0 or more."),
  compounding_enabled: z.preprocess((val) => val === 'on' || val === true, z.boolean()),
  max_late_fee_percentage: z.coerce.number().min(0).max(100, "Max percentage cannot exceed 100."),
});

// FIX 3: Update the action to have the correct signature for useActionState.
export async function updateLateFeeSettingsAction(
  prevState: LateFeeSettingsFormState,
  formData: FormData,
): Promise<LateFeeSettingsFormState> {
  
  const supabase = await createClient();
  const rawData = Object.fromEntries(formData);
  
  const validated = SettingsSchema.safeParse(rawData);
  if (!validated.success) {
    return { 
      success: false, 
      message: "Validation failed. Please check the fields.", 
      errors: validated.error.flatten().fieldErrors 
    };
  }
  
  // Destructure the validated data
  const { 
    preschoolId, 
    preschoolIdentifier, 
    ...settingsData 
  } = validated.data;

  // Use upsert to create or update settings.
  const { error } = await supabase.from("late_fee_settings").upsert({
    ...settingsData,
    preschool_id: preschoolId,
  }, { onConflict: 'preschool_id' });

  if (error) {
    return { success: false, message: `Database Error: ${error.message}` };
  }

  // Revalidate the path so the user sees the updated data.
  revalidatePath(`/${preschoolIdentifier}/admin/settings/late-fees`);
  return { success: true, message: "Late fee settings saved successfully." };
}