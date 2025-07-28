// src/lib/types/studentTypes.ts

/**
 * Enum-like union type representing valid student statuses.
 */
export type StudentStatus =
  | "active"
  | "inactive"
  | "graduated"
  | "pending_admission"
  | "Enrolled"
  | "Withdrawn";

/**
 * Basic student information used for class rosters.
 */
export interface StudentRosterItem {
  student_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string | null;
  status: StudentStatus;
  profile_image_url: string | null;
}

/**
 * Detailed student information used for list views (e.g., admin dashboard).
 */
export interface StudentListItem {
  student_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  class_name?: string;
  class_id?: string;
  profile_image_url?: string;
  status: StudentStatus;
}

/**
 * Shape of a guardian's profile, including their relationship to the student.
 */
export interface GuardianProfile {
  parent_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  profile_image_url: string | null;
  relationship_type: string;
  is_primary_contact: boolean;
}

export type StudentAttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Excused_Absent';

// ✅ 2. Define the type for the student's monthly attendance calendar view.
export interface StudentMonthlyAttendanceRecord {
  attendance_date: string;
  status: StudentAttendanceStatus; // Use the specific student status type
}

export interface DetailedAttendanceRecord {
  attendance_id: string;
  attendance_date: string;
  status: StudentAttendanceStatus;
  check_in_time: string | null;
  check_out_time: string | null;
  notes: string | null;
  // Add working_hours if your server action calculates it
  working_hours?: number; 
}
/**
 * Raw guardian data as returned from Supabase (joined query).
 */
export interface GuardianDataFromSupabase {
  relationship_type: string;
  is_primary_contact: boolean;
  parent: {
    parent_id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone_number: string;
    profile_image_url: string | null;
  };
}

/**
 * Summary of the most recent daily log entry.
 */
export interface DailyLogSummary {
  activity_type: string;
  description: string | null;
  log_date: string;
}

/**
 * Core student profile (used in multiple contexts).
 */
export interface StudentProfile {
  student_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string | null;
  status: StudentStatus;
  profile_image_url: string | null;
  allergies: string | null;
  medical_conditions: string | null;
  blood_group: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
}

/**
 * Student record shape as returned from Supabase with class relation.
 */
export interface StudentDataFromSupabase extends StudentProfile {
  class_id: string | null;
  class: {
    name: string;
  } | null;
}

/**
 * The complete data structure for a student's profile page as viewed by a teacher.
 */
export interface StudentProfileData {
  student: {
    student_id: string;
    classId: string;
    first_name: string;
    last_name: string;
    date_of_birth: string;
    gender: string;
    status: StudentStatus;
    profile_image_url: string | null;
    allergies: string | null;
    medical_conditions: string | null;
    blood_group: string | null;
    emergency_contact_name: string | null;
    emergency_contact_phone: string | null;
  };
  className: string | null;
  guardians: GuardianProfile[];
  latestLog: DailyLogSummary | null;
  teacherNote: string | null;
}

/**
 * Data structure for class items used in filter dropdowns.
 */


/**
 * Parameters for the admin-facing student list fetching action.
 */
export interface FetchStudentsListParams {
  preschoolId: string;
  query?: string;
  classId?: string;
  status?: string;
  page?: number;
  limit?: number;
}
