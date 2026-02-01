"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { TransportRequestWithDetails } from "@/lib/types/transportTypes";

// --- Data Fetching ---

export async function getTransportRequests(preschoolId: string): Promise<TransportRequestWithDetails[]> {
  const supabase = await createClient();

  // ✅ FIX 1a: First, execute the subquery to get the array of student IDs.
  const { data: students, error: studentIdError } = await supabase
    .from('student')
    .select('student_id')
    .eq('preschool_id', preschoolId);

  if (studentIdError || !students) {
    console.error("Error fetching student IDs for transport requests:", studentIdError);
    return [];
  }
  
  // Extract just the IDs into a simple array.
  const studentIds = students.map(s => s.student_id);

  // Handle the case where there are no students to avoid an empty .in() call error.
  if (studentIds.length === 0) {
    return [];
  }

  // ✅ FIX 1b: Now, use the resolved array of IDs in the `.in()` filter.
  const { data, error } = await supabase
    .from('transport_requests')
    .select(`
      *,
      student:student_id ( first_name, last_name ),
      requested_route:requested_route_id ( route_name ),
      requested_stop:requested_stop_id ( stop_name )
    `)
    .in('student_id', studentIds)
    .order('request_date', { ascending: false });

  if (error) {
    console.error("Error fetching transport requests:", error.message);
    return [];
  }
  // The join names now match the foreign key columns directly.
  return data as TransportRequestWithDetails[];
}

// --- Data Mutations ---

// ✅ FIX 2: We will now use this schema for runtime validation.
const reviewSchema = z.object({
  requestId: z.string().uuid(),
  isApproved: z.boolean(),
  reviewNotes: z.string().optional().nullable(),
});

/**
 * Processes an admin's decision on a transport request.
 */
export async function reviewTransportRequest(payload: z.infer<typeof reviewSchema>) {
  const supabase = await createClient();
  
  // Runtime validation using the schema
  const validated = reviewSchema.safeParse(payload);
  if (!validated.success) {
    return { error: "Invalid data provided." };
  }
  
  const { requestId, isApproved, reviewNotes } = validated.data;
  
  // ✅ FIX 3a: Get the current user to find their staff ID.
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Authentication failed." };

  const { data: staff } = await supabase.from('staff').select('staff_id').eq('auth_user_id', user.id).single();
  if (!staff) return { error: "Could not find staff profile for the current user." };
  
  const staffId = staff.staff_id;

  const { data: request, error: fetchError } = await supabase.from('transport_requests').select('*').eq('request_id', requestId).single();
  if (fetchError || !request) return { error: "Request not found." };
  
  const newStatus = isApproved ? 'Approved' : 'Rejected';
  // ✅ FIX 3b: Include the `reviewed_by_staff_id` in the update.
  const { error: updateError } = await supabase.from('transport_requests')
    .update({ 
      status: newStatus, 
      review_notes: reviewNotes, 
      reviewed_by_staff_id: staffId,
      review_date: new Date().toISOString(),
    })
    .eq('request_id', requestId);

  if (updateError) return { error: "Failed to update request status." };
  
  if (isApproved) {
    switch (request.request_type) {
      case 'Avail':
      case 'Change':
        await supabase.from('student_transport_assignments').upsert({
          student_id: request.student_id,
          route_id: request.requested_route_id,
          stop_id: request.requested_stop_id,
          effective_from_date: new Date().toISOString(),
          status: 'Active',
        }, { onConflict: 'student_id' });
        // TODO: Integrate with fees module
        break;
      
      case 'Withdraw':
        await supabase.from('student_transport_assignments')
          .update({ status: 'Withdrawn' })
          .eq('student_id', request.student_id);
        break;
    }
  }

  revalidatePath('/[preschoolIdentifier]/transport/requests', 'page');
  return { success: true };
}