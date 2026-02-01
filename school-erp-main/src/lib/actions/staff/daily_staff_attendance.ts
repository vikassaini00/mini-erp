"use server";

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { format } from 'date-fns';
import { type DailyRosterItem, attendanceUpdateSchema } from '@/lib/types/hrTypes';

// =====================================================================
// SERVER ACTIONS
// =====================================================================

/**
 * Fetches and calculates the attendance status for all active staff for a single day.
 * This is the primary data source for the automated attendance UI.
 * @param preschoolId The UUID of the preschool.
 * @param date The date for which to fetch statuses.
 * @returns A promise that resolves to an array of DailyRosterItem.
 */
export async function getStaffDailyStatuses(
    preschoolId: string, 
    date: Date
): Promise<DailyRosterItem[]> {
  const supabase = await createClient();
  const dateString = format(date, 'yyyy-MM-dd');

  // 1. Fetch the base list of staff. This part is okay.
  const { data: staffList, error: staffError } = await supabase
    .from('staff')
    .select('staff_id, first_name, last_name, role')
    .eq('preschool_id', preschoolId)
    .eq('is_active', true)
    .order('first_name');

  if (staffError) {
    console.error("Error fetching staff list for daily status:", staffError);
    return [];
  }

  // ✅ 2. EXPLICITLY TYPE the expected data from the RPC
  type RpcStatus = { staff_id: string; calculated_status: string };
  
  // Call the RPC to get the calculated status for that one day
  const { data: statuses, error: rpcError } = await supabase
    .rpc('get_staff_daily_attendance_status', {
      p_preschool_id: preschoolId,
      p_start_date: dateString,
      p_end_date: dateString,
    })
    .select('staff_id, calculated_status') // Ensure we only get what we need
    .returns<RpcStatus[]>(); // Tell TypeScript what to expect

  if (rpcError) {
    console.error("Error fetching daily statuses via RPC:", rpcError);
    return staffList.map(s => ({
        staff_id: s.staff_id,
        first_name: s.first_name,
        last_name: s.last_name,
        role: s.role,
        calculated_status: 'Error', // Indicate an error state
        check_in_time: null,
        check_out_time: null
    }));
  }

  // ✅ 3. EXPLICITLY TYPE the expected data from the select query
  type AttendanceRecord = {
    staff_id: string;
    check_in_time: string | null;
    check_out_time: string | null;
  };

  // Get the actual check-in/out times to populate the UI inputs
  const { data: attendanceRecords, error: recordsError } = await supabase
    .from('staff_attendance')
    .select('staff_id, check_in_time, check_out_time')
    .eq('preschool_id', preschoolId)
    .eq('attendance_date', dateString)
    .returns<AttendanceRecord[]>();

  if (recordsError) {
      console.error("Error fetching attendance time records:", recordsError);
      // Don't fail completely, just proceed without time data
  }

  // Combine all data sources into one clean array for the client
  // ✅ 4. EXPLICITLY TYPE parameters in map callbacks to avoid the 'any' error
  const statusMap = new Map(statuses.map((s: RpcStatus) => [s.staff_id, s.calculated_status]));
  const recordsMap = new Map(attendanceRecords?.map((r: AttendanceRecord) => [r.staff_id, r]));

  return staffList.map((staff): DailyRosterItem => ({
    staff_id: staff.staff_id,
    first_name: staff.first_name,
    last_name: staff.last_name,
    role: staff.role,
    // Provide a default status if none is found in the map
    calculated_status: statusMap.get(staff.staff_id) || 'Absent',
    // Ensure the final type is `string | null`
    check_in_time: recordsMap.get(staff.staff_id)?.check_in_time || null,
    check_out_time: recordsMap.get(staff.staff_id)?.check_out_time || null,
  }));
}


/**
 * Saves (upserts) a batch of staff attendance records.
 */
export async function saveStaffAttendance(
  preschoolId: string, 
  payload: z.infer<typeof attendanceUpdateSchema>
) {
  const supabase = await createClient();
  const validated = attendanceUpdateSchema.safeParse(payload);
  
  if (!validated.success) {
    console.error("Attendance save validation error:", validated.error.flatten());
    return { error: "Invalid data format. Please check the inputs." };
  }
  
  const dataToUpsert = validated.data.map(item => ({
    preschool_id: preschoolId,
    staff_id: item.staff_id,
    attendance_date: item.attendance_date,
    status: item.status,
    check_in_time: item.check_in_time || null,
    check_out_time: item.check_out_time || null,
  }));
  
  const { error } = await supabase
    .from('staff_attendance')
    .upsert(dataToUpsert, { onConflict: 'staff_id, attendance_date' });

  if (error) {
    console.error("Error saving staff attendance:", error.message);
    return { error: `Database error: ${error.message}` };
  }

  revalidatePath(`/${preschoolId}/hr/attendance`, 'page');
  return { success: true };
}