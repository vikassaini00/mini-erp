"use server";

import { createClient } from "@/lib/supabase/server";
import type { StudentAttendanceRecordForAdmin, AttendanceStatus } from "@/lib/types/attendanceTypes";

type RawStudentAttendanceRow = {
  student_id: string;
  first_name: string;
  last_name: string;
  profile_image_url: string | null;
  attendance_records?: {
    attendance_id: string;
    status: string;
    notes: string | null;
    check_in_time: string | null;
    check_out_time: string | null;
  }[];
};

export async function getStudentsWithAttendanceForAdminAction(
  preschoolId: string,
  classId: string,
  attendanceDate: string
): Promise<StudentAttendanceRecordForAdmin[]> {
  const supabase = await createClient();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(attendanceDate) || isNaN(Date.parse(attendanceDate))) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from("student")
      .select(`
        student_id, first_name, last_name, profile_image_url,
        attendance_records:attendance!left(attendance_id, status, notes, check_in_time, check_out_time)
      `)
      .eq("preschool_id", preschoolId)
      .eq("class_id", classId)
      .eq("status", "Enrolled")
      .filter("attendance_records.attendance_date", "eq", attendanceDate)
      .order("last_name")
      .order("first_name");

    if (error) {
      console.error("Error fetching students with attendance:", error);
      return [];
    }

    return (data || []).map((s: RawStudentAttendanceRow): StudentAttendanceRecordForAdmin => {
      const record = s.attendance_records?.[0];

      return {
        student_id: s.student_id,
        student_name: `${s.first_name || ""} ${s.last_name || ""}`.trim(),
        profile_image_url: s.profile_image_url,
        status: (record?.status ?? null) as AttendanceStatus | null,
        notes: record?.notes ?? null,
        check_in_time: record?.check_in_time ?? null,
        check_out_time: record?.check_out_time ?? null,
        attendance_id: record?.attendance_id ?? null,
      };
    });
  } catch (e: unknown) {
    console.error(
      "Unexpected error in getStudentsWithAttendanceForAdminAction:",
      e instanceof Error ? e.message : e
    );
    return [];
  }
}
