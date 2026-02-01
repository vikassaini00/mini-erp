"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
// Import the specific type for the admin list view
import { type LeaveRequestWithDetails } from "@/lib/types/hrTypes";

// ================================================================
// ✅ NEW ACTION: To fetch the list of leave requests for the admin page
// ================================================================
export async function getLeaveRequestsForAdmin(
  preschoolId: string
): Promise<LeaveRequestWithDetails[]> {
  const supabase = await createClient();

  // Call the new RPC that returns the correctly shaped, nested JSON
  const { data, error } = await supabase.rpc('get_leave_requests_with_details', {
    p_preschool_id: preschoolId,
  });

  if (error) {
    console.error("Error fetching leave requests for admin:", error);
    return [];
  }

  // The data now perfectly matches the `LeaveRequestWithDetails` type
  return data || [];
}


// ================================================================
// --- Your Existing Actions (Corrected) ---
// ================================================================

// --- Leave Type Actions (for Admin Settings) ---

const leaveTypeSchema = z.object({
  name: z.string().min(3, "Leave type name is required."),
  default_days_allocated: z.coerce.number().int().min(0, "Days must be a positive number."),
});

export async function createOrUpdateLeaveType(
  preschoolId: string,
  payload: z.infer<typeof leaveTypeSchema> & { id?: number }
) {
  const supabase = await createClient();
  
  const { error } = await supabase.from('leave_types').upsert({
    ...payload,
    preschool_id: preschoolId
  });

  if (error) {
    console.error("Error creating/updating leave type:", error);
    return { success: false, message: error.message };
  }

  revalidatePath(`/${preschoolId}/hr/settings`);
  return { success: true };
}

// --- Leave Application Actions (The Workflow) ---

const applicationSchema = z.object({
  leave_type_id: z.coerce.number().int(),
  start_date: z.coerce.date(),
  end_date: z.coerce.date(),
  reason: z.string().optional(),
});

export async function submitLeaveApplication(
  preschoolId: string,
  staffId: string, 
  payload: z.infer<typeof applicationSchema>
) {
  const supabase = await createClient();
  
  const { error } = await supabase.from('leave_applications').insert({
    preschool_id: preschoolId,
    staff_id: staffId,
    ...payload
  });
  
  if (error) {
    console.error("Error submitting leave application:", error);
    return { success: false, message: error.message };
  }

  revalidatePath(`/${preschoolId}/my-leave`);
  revalidatePath(`/${preschoolId}/hr/leave-requests`);
  return { success: true };
}

export async function reviewLeaveApplication(
  preschoolId: string,
  applicationId: string,
  isApproved: boolean,
  reviewingStaffId: string
) {
  const supabase = await createClient();

  if (isApproved) {
    const { error } = await supabase.rpc('approve_leave_and_update_rosters', {
      p_application_id: applicationId,
      p_reviewing_staff_id: reviewingStaffId,
    });

    if (error) {
      console.error("Error during leave approval transaction:", error);
      return { success: false, message: `Approval failed: ${error.message}` };
    }
  } else {
    const { error } = await supabase
      .from('leave_applications')
      .update({
        status: 'Rejected',
        reviewed_by_staff_id: reviewingStaffId,
        review_date: new Date().toISOString()
      })
      .eq('preschool_id', preschoolId)
      .eq('id', applicationId);

    if (error) {
      console.error("Error rejecting leave application:", error);
      return { success: false, message: "Failed to reject the application." };
    }
  }

  revalidatePath(`/${preschoolId}/hr/leave-requests`);
  revalidatePath(`/${preschoolId}/staff/attendance`); 
  revalidatePath(`/${preschoolId}/my-leave`);
  return { success: true };
}