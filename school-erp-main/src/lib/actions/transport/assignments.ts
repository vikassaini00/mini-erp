"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const assignmentSchema = z.object({
  studentId: z.string().uuid(),
  routeId: z.string().uuid("Please select a route."),
  stopId: z.string().uuid("Please select a stop."),
});

/**
 * Assigns or updates a student's transport service.
 * Uses `upsert` to handle both new and existing assignments seamlessly.
 */
export async function assignStudentToTransport(
  payload: z.infer<typeof assignmentSchema>
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const validated = assignmentSchema.safeParse(payload);
  if (!validated.success) return { success: false, error: "Invalid data." };
  
  const { studentId, routeId, stopId } = validated.data;

  try {
    const { error } = await supabase.from('student_transport_assignments').upsert({
      student_id: studentId,
      route_id: routeId,
      stop_id: stopId,
      effective_from_date: new Date().toISOString(),
      status: 'Active',
    }, { onConflict: 'student_id' }); // If student_id exists, UPDATE; otherwise, INSERT.

    if (error) throw error;
    
    // TODO: Integrate with fees module here.
    // e.g., create a new `student_fee_dues` record for the transport fee.

    revalidatePath(`/`, 'layout'); // Revalidate everything to be safe
    return { success: true };
  } catch (err) {
    const error = err as Error;
    return { success: false, error: error.message };
  }
}

/**
 * Unassigns a student from the transport service.
 */
export async function unassignStudentFromTransport(
  studentId: string
): Promise<{ success: boolean; error?: string }> {
    const supabase = await createClient();
    try {
        const { error } = await supabase.from('student_transport_assignments').delete().eq('student_id', studentId);
        if (error) throw error;
        revalidatePath(`/`, 'layout');
        return { success: true };
    } catch (err) {
        const error = err as Error;
        return { success: false, error: error.message };
    }
}