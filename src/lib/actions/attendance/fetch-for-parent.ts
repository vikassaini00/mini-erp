"use server";

import { createClient } from "@/lib/supabase/server";
import { startOfMonth, endOfMonth, format } from 'date-fns';

// ✅ Import the specific student-related attendance types
import type { StudentMonthlyAttendanceRecord } from '@/lib/types/studentTypes'; // Or your central attendanceTypes.ts file
import {type  AttendanceRecord } from '@/lib/types/attendanceTypes'
export async function getStudentMonthlyAttendanceAction(
  studentId: string,
  month: number,
  year: number
): Promise<StudentMonthlyAttendanceRecord[]> {
  if (!studentId || !month || !year) return [];

  // Corrected: synchronous createClient call
  const supabase = await createClient();
  const startDate = format(startOfMonth(new Date(year, month - 1)), 'yyyy-MM-dd');
  const endDate = format(endOfMonth(new Date(year, month - 1)), 'yyyy-MM-dd');

  try {
    const { data, error } = await supabase
      .from('attendance')
      .select('attendance_date, status')
      .eq('student_id', studentId)
      .gte('attendance_date', startDate)
      .lte('attendance_date', endDate);

    if (error) {
      console.error("Error fetching monthly attendance for parent:", error);
      return [];
    }

    // Safely cast the data to the correct type before returning
    return (data as StudentMonthlyAttendanceRecord[]) || [];
  } catch (e: unknown) {
    console.error(
      "Unexpected error in getStudentMonthlyAttendanceAction:",
      e instanceof Error ? e.message : e
    );
    return [];
  }
}

export async function getFullAttendanceHistoryForChild(
  studentId: string
): Promise<AttendanceRecord[]> {
  // Corrected: synchronous createClient call
  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from('attendance') // Corrected table name based on your schema
      .select('attendance_id, attendance_date, status, check_in_time, check_out_time, notes')
      .eq('student_id', studentId)
      .order('attendance_date', { ascending: false });

    if (error) {
      console.error("Error fetching child attendance history:", error);
      return [];
    }

    // Safely cast the data to the correct type before returning
    return (data as AttendanceRecord[]) || [];
  } catch (e: unknown) {
    console.error(
      "Unexpected error in getFullAttendanceHistoryForChild:",
      e instanceof Error ? e.message : e
    );
    // ✅ THE FIX IS HERE: The catch block must also return a value.
    return [];
  }
}