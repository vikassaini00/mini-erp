"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { type StaffWithAttendance } from "@/lib/types/hrTypes"; // We will define this in the next step

/**
 * Fetches all active staff for a given preschool and joins their attendance
 * record for a specific date.
 * @param preschoolId The UUID of the preschool.
 * @param date The date to fetch attendance for (e.g., '2024-07-20').
 * @returns A promise that resolves to an array of staff with their attendance status.
 */
export async function getStaffAttendanceByDate(preschoolId: string, date: string): Promise<StaffWithAttendance[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('staff')
    .select(`
      staff_id,
      first_name,
      last_name,
      role,
      attendance:staff_attendance ( status, check_in_time, check_out_time )
    `)
    .eq('preschool_id', preschoolId)
    .eq('is_active', true)
    // This is a special Supabase filter to join on a specific date
    .eq('attendance.attendance_date', date)
    .order('first_name');

  if (error) {
    console.error("Error fetching staff attendance:", error.message);
    return [];
  }

  // The join returns an array for attendance, we need to flatten it to an object
  return data.map(staff => ({
    ...staff,
    attendance: staff.attendance[0] || null
  }));
}

// Schema for updating attendance records
const attendanceUpdateSchema = z.array(z.object({
  staff_id: z.string().uuid(),
  attendance_date: z.string(), // YYYY-MM-DD format
  status: z.enum(['Present', 'Absent', 'Half-day']),
  check_in_time: z.string().nullable(),
  check_out_time: z.string().nullable(),
}));

/**
 * Takes a list of staff attendance updates and upserts them into the database.
 * This is used to save the entire day's roster at once.
 */
export async function saveStaffAttendance(preschoolId: string, payload: z.infer<typeof attendanceUpdateSchema>) {
  const supabase = await createClient();
  const validated = attendanceUpdateSchema.safeParse(payload);
  if (!validated.success) {
    return { error: "Invalid data format." };
  }
  
  // Prepare data for upsert
  const dataToUpsert = validated.data.map(item => ({
    preschool_id: preschoolId,
    staff_id: item.staff_id,
    attendance_date: item.attendance_date,
    status: item.status,
    check_in_time: item.check_in_time || null,
    check_out_time: item.check_out_time || null,
  }));
  
  // Use `upsert` to either create a new record or update an existing one for that day
  const { error } = await supabase
    .from('staff_attendance')
    .upsert(dataToUpsert, { onConflict: 'staff_id, attendance_date' });

  if (error) {
    console.error("Error saving staff attendance:", error.message);
    return { error: "Failed to save attendance." };
  }

  revalidatePath('/[preschoolIdentifier]/hr/attendance', 'page');
  return { success: true };
}