"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// Zod schema for validating the maintenance log form
const maintenanceSchema = z.object({
  service_date: z.coerce.date({
    required_error: "Service date is required.",
  }),
  description: z.string().min(3, "A brief description is required."),
  cost: z.coerce.number().min(0, "Cost must be a positive number.").optional().nullable(),
  next_service_due_date: z.coerce.date().optional().nullable(),
});

/**
 * Creates a new maintenance log or updates an existing one for a specific vehicle.
 */
export async function createOrUpdateMaintenanceLog(
  vehicleId: string,
  payload: z.infer<typeof maintenanceSchema> & { maintenance_id?: string }
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const { maintenance_id, ...logData } = payload;
  
  const validated = maintenanceSchema.safeParse(logData);
  if (!validated.success) {
    return { success: false, error: "Invalid data provided. Please check the fields." };
  }
  
  const dataToUpsert = {
    ...validated.data,
    vehicle_id: vehicleId,
  };

  try {
    if (maintenance_id) {
      const { error } = await supabase.from('vehicle_maintenance').update(dataToUpsert).eq('maintenance_id', maintenance_id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('vehicle_maintenance').insert(dataToUpsert);
      if (error) throw error;
    }

    // Revalidate the specific vehicle's detail page
    revalidatePath(`/`, 'layout');
    return { success: true };
  } catch (err) {
    const error = err as Error;
    return { success: false, error: error.message };
  }
}