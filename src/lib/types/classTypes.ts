// src/lib/types/classTypes.ts

/**
 * Types related to Class Management for both Admin and other portals.
 */

// This is the data structure for the form itself
export interface ClassFormData {
  class_id?: string;
  preschool_id?: string;
  name: string;
  section?: string | null;
  capacity?: string | number | null;
  room_number?: string | null;
  description?: string | null;
  academic_year_id?: string | null;
  is_active?: boolean;
  // Use a more specific name for the form dropdown
  homeroom_teacher_id?: string | null;
}

// Option for the Academic Year dropdown
export interface AcademicYearOption {
  academic_year_id: string;
  year_name: string;
  is_current?: boolean;
}
export type ClassTeacher = {
  teacher_id: string;
  is_primary_teacher?: boolean;
};

// Option for the Teacher dropdown
export interface TeacherOption {
  staff_id: string;
  name: string;
}
// src/lib/types/classTypes.ts

export type AcademicYearOptionForForm = {
  academic_year_id: string;
  year_name: string;
  is_current?: boolean;
};

export type TeacherOptionForForm = {
  staff_id: string;
  name: string;
};

// src/lib/types/classTypes.ts (or wherever you keep types)
export interface ClassData {
  class_id?: string;         // optional because for new class it will be undefined
  preschool_id: string;
  academic_year_id?: string | null;
  name: string;
  section?: string | null;
  capacity?: number | null;
  room_number?: string | null;
  description?: string | null;
  is_active?: boolean;
}
export interface Teacher {
  staff_id: string;
  first_name: string;
  last_name: string;
}

// The shape of a teacher who is assigned to a class
// This is the type we will use everywhere.
export interface AssignedTeacher {
  class_teacher_id: string;
  preschool_id: string;
  class_id: string;
  teacher_id: string;
  academic_year_id?: string | null;
  is_primary_teacher: boolean | null;
  created_at: string;
  updated_at: string;
  staff_id: string;
  first_name?: string;
  last_name?: string;
}

export interface Teacher {
  staff_id: string;
  first_name: string;
  last_name: string;
}

export interface ActionState {
  success: boolean;
  message?: string;
}
// For Supabase response from 'class' table joins
export interface SupabaseClassTeacher {
  teacher: Teacher | Teacher[] | null;
}



export interface SupabaseAcademicYear {
  academic_year_id: string;
  year_name: string;
}

export interface SupabaseStudentCount {
  count: number;
}


// Final shape returned to client
export interface ClassListItem {
  class_id: string;
  name: string;
  section?: string | null;
  capacity: number;
  student_count: number;
  teacher_names?: string[];
  academic_year_name: string;
  status: 'Active' | 'Inactive';
  room_number?: string | null;
  description?: string | null;
}

// Used for dropdown filters on the client side
export interface AcademicYearFilterItem {
  id: string;
  name: string;
}
// Supabase raw join types

export interface SupabaseAcademicYear {
  academic_year_id: string;
  year_name: string;
}

// The raw result from Supabase join query
export interface SupabaseClassRow {
  class_id: string;
  name: string;
  section?: string | null;
  capacity: number;
  is_active: boolean;
  room_number?: string | null;
  description?: string | null;
  academic_year: SupabaseAcademicYear | SupabaseAcademicYear[] | null;
  students?: { count: number }[];
  class_teachers?: SupabaseClassTeacher[];
}
export interface SupabaseTeacher {
  staff_id: string;
  first_name: string;
  last_name: string;
}

export interface SupabaseClassTeacher {
  teacher: SupabaseTeacher | SupabaseTeacher[] | null;
}

export interface SupabaseAcademicYear {
  academic_year_id: string;
  year_name: string;
}

export interface SupabaseClassDetailsRow {
  class_id: string;
  name: string;
  section?: string | null;
  capacity: number;
  is_active: boolean;
  room_number?: string | null;
  description?: string | null;
  academic_year: SupabaseAcademicYear | SupabaseAcademicYear[] | null;
  class_teachers: SupabaseClassTeacher[];
}
export interface ClassDetails {
  class_id: string;
  name: string;
  section?: string | null;
  capacity: number;
  is_active: boolean;
  room_number?: string | null;
  description?: string | null;
  academic_year_id: string;
  academic_year_name: string;
  teacher_names?: string[];
  student_count: number; // The client component needs this
}