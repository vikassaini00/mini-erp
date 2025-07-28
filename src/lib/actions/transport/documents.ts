"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// ✅ The unused import of `VehicleDocument` has been removed.

// Zod Schema for validation
const documentSchema = z.object({
  doc_name: z.string().min(3, "Document name is required."),
  expiry_date: z.coerce.date({
    required_error: "Expiry date is required.",
  }),
  file_url: z.string().url("Must be a valid URL.").optional().nullable(),
});

/**
 * Creates a new document or updates an existing one for a specific vehicle.
 */
export async function createOrUpdateDocument(
  vehicleId: string,
  payload: z.infer<typeof documentSchema> & { doc_id?: string }
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const { doc_id, ...docData } = payload;
  
  const validated = documentSchema.safeParse(docData);
  if (!validated.success) {
    return { success: false, error: "Invalid data provided." };
  }
  
  const dataToUpsert = {
    ...validated.data,
    vehicle_id: vehicleId,
  };

  try {
    if (doc_id) {
      const { error } = await supabase.from('vehicle_documents').update(dataToUpsert).eq('doc_id', doc_id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('vehicle_documents').insert(dataToUpsert);
      if (error) throw error;
    }

    revalidatePath(`/`, 'layout'); // Revalidate the whole layout to be safe
    return { success: true };
  } catch (err) {
    const error = err as Error;
    return { success: false, error: error.message };
  }
}