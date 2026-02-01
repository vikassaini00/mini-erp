"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// Define the shape of the data returned to the client
interface MarkAttendanceResult {
  success: boolean;
  message: string;
  checkInTime?: string | null;
  checkOutTime?: string | null;
}

/**
 * Allows a logged-in staff member to mark their attendance (check-in or check-out).
 * It securely gets the staff_id from the authenticated user.
 * @param preschoolId The UUID of the preschool.
 * @param action 'check-in' or 'check-out'.
 */
export async function markSelfAttendanceAction(
  preschoolId: string,
  action: 'check-in' | 'check-out'
): Promise<MarkAttendanceResult> {
  const supabase = await createClient();

  // 1. Get the authenticated user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, message: "Authentication failed. Please log in again." };
  }

  // 2. Get the staff_id linked to the authenticated user
  const { data: staff } = await supabase
    .from('staff')
    .select('staff_id')
    .eq('auth_user_id', user.id)
    .eq('preschool_id', preschoolId)
    .single();

  if (!staff) {
    return { success: false, message: "Could not find a staff profile for your account." };
  }
  const staffId = staff.staff_id;
  const today = new Date().toISOString().split('T')[0];

  try {
    // 3. Check if an attendance record for today already exists
    const { data: existingRecord, error: findError } = await supabase
      .from('staff_attendance')
      .select('id, check_in_time, check_out_time')
      .eq('staff_id', staffId)
      .eq('attendance_date', today)
      .maybeSingle();

    if (findError) throw findError;
    
    const currentTime = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });

    if (existingRecord) {
      // Record exists, so we UPDATE it
      if (action === 'check-out') {
        const { data: updatedRecord, error } = await supabase
          .from('staff_attendance')
          .update({ check_out_time: currentTime })
          .eq('id', existingRecord.id)
          .select('check_in_time, check_out_time')
          .single();
        
        if (error) throw error;
        revalidatePath(`/${preschoolId}/staff/my-attendance`);
        return { 
          success: true, 
          message: "Checked out successfully!", 
          checkInTime: updatedRecord!.check_in_time,
          checkOutTime: updatedRecord!.check_out_time
        };
      } else {
        return { success: false, message: "You have already checked in today." };
      }
    } else {
      // No record exists, so we INSERT a new one
      if (action === 'check-in') {
        const { data: newRecord, error } = await supabase
          .from('staff_attendance')
          .insert({
            // ✅ THE FIX IS HERE: Add the preschool_id to the insert payload.
            preschool_id: preschoolId,
            staff_id: staffId,
            attendance_date: today,
            status: 'Present',
            check_in_time: currentTime,
          })
          .select('check_in_time, check_out_time')
          .single();

        if (error) throw error;
        revalidatePath(`/${preschoolId}/staff/my-attendance`);
        return { 
          success: true, 
          message: "Checked in successfully!", 
          checkInTime: newRecord!.check_in_time,
          checkOutTime: newRecord!.check_out_time
        };
      } else {
        return { success: false, message: "You must check in before you can check out." };
      }
    }
  } catch (error: any) {
    console.error("Error marking attendance:", error);
    return { success: false, message: error.message || "An unexpected error occurred." };
  }
}

/**
 * Fetches the attendance status for the current staff member for today.
 */
export async function getSelfAttendanceStatus(preschoolId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: staff } = await supabase
      .from('staff')
      .select('staff_id')
      .eq('auth_user_id', user.id)
      .eq('preschool_id', preschoolId)
      .single();
      
    if (!staff) return null;
    
    const today = new Date().toISOString().split('T')[0];

    const { data: attendanceRecord, error } = await supabase
        .from('staff_attendance')
        .select('check_in_time, check_out_time')
        .eq('staff_id', staff.staff_id)
        .eq('attendance_date', today)
        .maybeSingle(); // Using maybeSingle() is safer here
    
    if (error) {
        console.error("Error fetching self attendance status:", error);
        return null;
    }
        
    return attendanceRecord;
}