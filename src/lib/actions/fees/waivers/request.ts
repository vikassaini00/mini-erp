// Create a new action file: src/lib/actions/fees/waivers/request.ts

"use server";
import { createClient } from "@/lib/supabase/server";

export async function requestFeeWaiver(dueId: string, reason: string) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, message: "Not authenticated." };
  
  // Find staff profile to link the request
  const { data: staff } = await supabase.from('staff').select('staff_id, preschool_id').eq('user_id', user.id).single();
  if (!staff) return { success: false, message: "Staff profile not found." };

  // Logic: Create a pending request in the new table
  const { error } = await supabase
    .from('waiver_requests')
    .insert({
      due_id: dueId,
      preschool_id: staff.preschool_id,
      requested_by_staff_id: staff.staff_id,
      request_reason: reason,
      status: 'pending'
    });

  if (error) {
    console.error("Error creating waiver request:", error);
    return { success: false, message: "Could not submit waiver request." };
  }

  // NOTE: You would revalidate the approvals page path here
  // revalidatePath(`/${staff.preschool_id}/fees/approvals`);

  return { success: true, message: "Waiver request submitted for approval." };
}