// This file is the single source of truth for all types related to teachers.

export interface TeacherLayoutData {
  staffId: string;
  teacherFirstName: string;
  teacherLastName: string;
  preschoolId: string;
  preschoolName: string;
  profileImageUrl: string | null;
}

export interface AssignedClassDetail {
  class_id: string;
  name: string;
  section: string | null;
  room_number: string | null;
  student_count: number;
}

// Type representing the raw data returned from the Supabase staff query
export interface StaffRecord {
  staff_id: string;
  first_name: string;
  last_name: string;
  role: string;
  profile_image_url: string | null;
  // ✅ FIX: The preschool join can be null if something goes wrong. Make it optional.
  preschool?: {
    name: string;
  } | null;
}

// Type representing the raw data from the Supabase class assignment query
export interface ClassAssignmentResponse {
  class: {
    class_id: string;
    name: string;
    section: string | null;
    room_number: string | null;
    preschool_id: string;
    students: { count: number }[];
  };
}