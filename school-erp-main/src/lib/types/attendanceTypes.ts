// src/lib/types/attendanceTypes.ts

// Define the strict set of allowed status values (match with DB enum or usage)
export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Excused_Absent';
import { z } from "zod";


export interface ClassBasicInfoForAdmin {
  class_id: string;
  name: string;
}


// src/lib/actions/attendance/types.ts

// ... (your other types like AttendanceStatus, MonthlyAttendanceRecord, etc. are already here)

// ✅ FIX: Add this new interface to your types file.
// This defines the shape for a single, detailed attendance record.
export interface AttendanceRecord {
  attendance_id: string;
  attendance_date: string;
  status: AttendanceStatus;
  check_in_time: string | null;
  check_out_time: string | null;
  notes: string | null;
}

export interface StudentForAttendance {
  student_id: string;
  first_name: string;
  last_name: string;
  profile_image_url?: string | null;
  current_attendance_status?: AttendanceStatus | null;
  current_attendance_notes?: string | null;
  attendance_id?: string | null;
}

export const SingleAttendanceRecordSchema = z.object({
  student_id: z.string().uuid(),
  status: z.enum(['Present', 'Absent', 'Late', 'Excused_Absent']),
  notes: z.string().max(500).optional().nullable(),
});

export const SaveAttendanceBatchSchema = z.object({
  preschool_id: z.string().uuid(),
  class_id: z.string().uuid(),
  attendance_date: z.string().date(),
  recorded_by_staff_id: z.string().uuid(),
  attendances: z.array(SingleAttendanceRecordSchema),
});

export type SaveAttendanceFormState = {
  message?: string | null;
  errors?: z.ZodIssue[];
  fieldErrors?: { [key: string]: string[] | undefined } | null;
  success: boolean;
};

export interface StudentAttendanceRecordForAdmin {
  student_id: string;
  student_name: string;
  profile_image_url?: string | null;
  status: AttendanceStatus | null;
  check_in_time?: string | null;
  check_out_time?: string | null;
  notes?: string | null;
  attendance_id?: string | null;
}

export const UpdateAttendanceSchema = z.object({
    preschool_id: z.string().uuid(),
    class_id: z.string().uuid(),
    student_id: z.string().uuid(),
    attendance_date: z.string().date(),
    status: z.enum(['Present', 'Absent', 'Late', 'Excused_Absent', '']),
    notes: z.string().max(500).optional().nullable(),
    recorded_by_staff_id: z.string().uuid(),
    attendance_id: z.string().uuid().optional().nullable(),
});

export type UpdateAttendanceFormState = {
    message?: string | null;
    errors?: z.ZodIssue[];
    fieldErrors?: { [key: string]: string[] | undefined };
    success: boolean;
    updatedRecord?: StudentAttendanceRecordForAdmin;
};

// Single attendance record fetched for a student (e.g. list or detail view)
export interface AttendanceRecordForStudent {
  attendance_date: string;           // Format: YYYY-MM-DD
  status: AttendanceStatus;          // Must match one of the defined statuses
  notes?: string | null;
  check_in_time?: string | null;     // Format: HH:MM:SS
  check_out_time?: string | null;    // Format: HH:MM:SS
}

export interface MonthlyAttendanceRecord {
  attendance_date: string;
  check_in_time: string | null;
  check_out_time: string | null;
  status: string;
  working_hours: number;
}
// Attendance records for a calendar UI

// Full raw attendance record from the DB (e.g. used in admin or staff actions)
export interface FullAttendanceRecord {
  attendance_id: string;
  preschool_id: string;
  class_id: string;
  student_id: string;
  attendance_date: string;
  status: AttendanceStatus;
  check_in_time: string | null;
  check_out_time: string | null;
  notes: string | null;
  recorded_by_staff_id: string | null;
  created_at: string;
  updated_at: string;
}
