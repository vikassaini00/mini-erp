"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { MonthlyAttendanceRecord } from "@/lib/types/attendanceTypes"
// ... (your other actions like markSelfAttendanceAction)

// Type for the data returned by our new RPC


/**
 * Fetches the attendance history for a specific staff member and month.
 */
export async function getMonthlyAttendanceAction(
  staffId: string,
  month: number, // 1 for Jan, 2 for Feb, etc.
  year: number
): Promise<MonthlyAttendanceRecord[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_staff_monthly_attendance', {
    p_staff_id: staffId,
    p_month: month,
    p_year: year
  });

  if (error) {
    console.error("Error fetching monthly attendance:", error);
    return [];
  }
  return data;
}

/**
 * Submits an attendance correction request.
 * (Note: You will need a `correction_requests` table for this to work).
 */
export async function submitCorrectionRequestAction(
  preschoolId: string,
  staffId: string,
  formData: FormData
): Promise<{ success: boolean, message: string }> {
    const supabase = await createClient();

    const date = formData.get('date') as string;
    const reason = formData.get('reason') as string;

    // Basic validation
    if (!date || !reason || reason.length < 10) {
        return { success: false, message: "Please provide a valid date and a detailed reason." };
    }
    
    // Create a new record in your `correction_requests` table (you need to create this table)
    const { error } = await supabase.from('attendance_correction_requests').insert({
        staff_id: staffId,
        preschool_id: preschoolId,
        attendance_date: date,
        reason: reason,
        status: 'Pending'
    });

    if (error) {
        console.error("Error submitting correction request:", error);
        return { success: false, message: error.message };
    }

    revalidatePath(`/${preschoolId}/staff/my-attendance-history`);
    return { success: true, message: "Your correction request has been submitted." };
}