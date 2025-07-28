"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidateFeePaths } from "../utils";

// Type-safe structure for request row
type WaiverRequestRow = {
  due_id: string;
  status: string;
  preschool_id: string;
  student_fee_dues: {
    student_id: string;
  };
};

export async function reviewWaiverRequest(
  requestId: string,
  decision: "approve" | "reject",
  rejectionReason?: string
): Promise<{ success: boolean; message: string }> {
  if (decision === "reject" && !rejectionReason) {
    return { success: false, message: "A reason is required for rejection." };
  }

  const supabase = await createClient();

  // 1. Get current user
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData?.user) {
    return { success: false, message: "Not authenticated." };
  }

  const userId = userData.user.id;

  // 2. Fetch staff record to check role
  const { data: staffReviewer, error: staffError } = await supabase
    .from("staff")
    .select("staff_id, role")
    .eq("user_id", userId)
    .single();

  if (staffError || !staffReviewer) {
    return { success: false, message: "Staff record not found." };
  }

  if (!["admin", "principal"].includes(staffReviewer.role)) {
    return {
      success: false,
      message: "Unauthorized: Approval/rejection requires principal or admin rights.",
    };
  }

  // 3. Fetch waiver request and student
  const { data: request, error: requestError } = await supabase
    .from("waiver_requests")
    .select(`
      due_id,
      status,
      preschool_id,
      student_fee_dues:student_fee_dues!waiver_requests_due_id_fkey (
        student_id
      )
    `)
    .eq("request_id", requestId)
    .single<WaiverRequestRow>();

  if (requestError || !request) {
    return { success: false, message: "Waiver request not found." };
  }

  if (request.status !== "pending") {
    return { success: false, message: "This request has already been reviewed." };
  }

  const studentId = request.student_fee_dues?.student_id;

  // 4. If approved, manually waive the due
  if (decision === "approve") {
    const { error: updateDueError } = await supabase
      .from("student_fee_dues")
      .update({
        status: "Waived",
        amount_paid: 0,
        discount_applied: 0,
      })
      .eq("due_id", request.due_id);

    if (updateDueError) {
      console.error("Error waiving due:", updateDueError.message);
      return { success: false, message: "Failed to waive the fee due." };
    }
  }

  // 5. Update waiver request status
  const { error: updateRequestError } = await supabase
    .from("waiver_requests")
    .update({
      status: decision === "approve" ? "approved" : "rejected",
      reviewed_by_staff_id: staffReviewer.staff_id,
      rejection_reason: decision === "reject" ? rejectionReason : null,
      updated_at: new Date().toISOString(),
    })
    .eq("request_id", requestId);

  if (updateRequestError) {
    return { success: false, message: "Failed to update waiver request status." };
  }

  // 6. Revalidate affected paths
  if (studentId) {
    revalidateFeePaths(request.preschool_id, studentId);
  }

  return { success: true, message: `Request has been ${decision}d.` };
}
