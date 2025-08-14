"use server";

import { createClient } from "@/lib/supabase/server";
import { createAlertAction } from '@/lib/actions/alerts/createAlertAction';
import { format, isValid } from "date-fns";

export type SendReminderResult = 
  | { success: true; message: string; }
  | { success: false; error: string; };

export async function sendFeeReminder(dueId: string): Promise<SendReminderResult> {
  try {
    const supabase = await createClient();

    const { data: dueDetails, error: dueError } = await supabase
      .from('student_fee_dues')
      .select(`
        due_date,
        preschool_id,
        student:student_id!inner (
          student_id,
          first_name,
          student_parent!inner (
            parent!inner (
              auth_user_id,
              first_name
            )
          )
        )
      `)
      .eq('due_id', dueId)
      .single();

    if (dueError) throw new Error(`Database query failed: ${dueError.message}`);
    if (!dueDetails) {
      throw new Error(`Could not find a complete record for this fee due. The linked student or parent may have been deleted.`);
    }
    
    // ✅ THE FIX: Check if 'student' is an array and handle both cases.
    const studentObject = Array.isArray(dueDetails.student) ? dueDetails.student[0] : dueDetails.student;
    if (!studentObject) {
      throw new Error("Student details not found for this fee due.");
    }

    const studentParentLink = Array.isArray(studentObject.student_parent) ? studentObject.student_parent[0] : studentObject.student_parent;
    if (!studentParentLink) {
      throw new Error("No parent is linked to this student.");
    }
    
    const parentObject = Array.isArray(studentParentLink.parent) ? studentParentLink.parent[0] : studentParentLink.parent;
    const parentUserId = parentObject?.auth_user_id;
    if (!parentUserId) {
      throw new Error("This parent does not have a portal account.");
    }

    // --- Date Validation ---
    const dueDate = new Date(dueDetails.due_date);
    if (!isValid(dueDate)) throw new Error(`Invalid due_date format: ${dueDetails.due_date}`);
    const formattedDueDate = format(dueDate, "dd MMMM, yyyy");

    const parentName = parentObject?.first_name || 'Parent';

    // ✅ Use the guaranteed single objects here.
    const alertResult = await createAlertAction({
      preschoolId: dueDetails.preschool_id,
      recipientUserIds: [parentUserId],
      title: "Fee Due Reminder",
      message: `Dear ${parentName}, a fee for ${studentObject.first_name} is due on ${formattedDueDate}.`,
      type: "fee_reminder",
      linkTo: `/${dueDetails.preschool_id}/children/${studentObject.student_id}/parent-fees`
    });

    if (!alertResult.success) {
      throw new Error(alertResult.error || "Failed to create the alert notification.");
    }
    
    return { 
      success: true, 
      message: `Reminder sent to ${parentName}.` 
    };

  } catch (error) {
    const message = error instanceof Error ? error.message : "An unexpected error occurred.";
    console.error("sendFeeReminder Action Failed:", message);
    return { success: false, error: message };
  }
}