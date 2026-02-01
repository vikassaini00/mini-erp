// src/lib/types/studentProfileTypes.ts
import { z } from "zod";
export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Excused_Absent';
// Interface for the full student profile data needed by admin
export interface AdminStudentProfileData {
  student_id: string;
  preschool_id: string;
  class_id?: string | null;
  class_name?: string | null;
  class_section?: string | null;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender?: string | null;
  blood_group?: string | null;
  nationality?: string | null;
  aadhar_number?: string | null;
  enrollment_date?: string | null;
  profile_image_url?: string | null;
  status: string;
  remarks?: string | null;
  created_at: string;
  updated_at: string;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  allergies?: string | null;
  medical_conditions?: string | null;
  notes?: string | null;
  parents: Array<{
    parent_id: string;
    first_name: string;
    last_name: string;
    email?: string | null;
    phone_number: string;
    relationship_type?: string;
  }>;
}
export interface ParentForLinking {
  parent_id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone_number?: string | null; // Optional from parent table
  relationship_type?: string; // This comes from the join table
}
// Zod Schema for Student Profile Edit Form Validation (Admin)
export const StudentProfileEditSchema = z.object({
  student_id: z.string().uuid(),
  preschool_id: z.string().uuid(),
  first_name: z.string().min(1, "First name is required.").max(100),
  last_name: z.string().min(1, "Last name is required.").max(100),
  date_of_birth: z.string().refine((date) => date && !isNaN(Date.parse(date)), { message: "Invalid date of birth." }),
  gender: z.string().max(20).optional().nullable().or(z.literal('')),
  class_id: z.string().uuid("Class assignment requires a valid ID if provided.").optional().nullable().or(z.literal('')),
  status: z.string().min(1, "Status is required.").max(50),
  enrollment_date: z.string().refine((date) => date === '' || date === null || !isNaN(Date.parse(date)), { message: "Invalid enrollment date."}).optional().nullable(),
  profile_image_url: z.string().url("Must be a valid URL.").optional().nullable().or(z.literal('')),
  emergency_contact_name: z.string().max(100).optional().nullable().or(z.literal('')),
  emergency_contact_phone: z.string().max(20).optional().nullable().or(z.literal('')),
  allergies: z.string().max(1000).optional().nullable().or(z.literal('')),
  medical_conditions: z.string().max(1000).optional().nullable().or(z.literal('')),
  notes: z.string().max(2000).optional().nullable().or(z.literal('')),
  remarks: z.string().max(2000).optional().nullable().or(z.literal('')),
});
export type StudentProfileEditInput = z.infer<typeof StudentProfileEditSchema>;

export interface AttendanceRecordForStudent {
  attendance_id: string;
  attendance_date: string;
  status: AttendanceStatus;
  remarks: string | null;
}
// Type for the form state returned by the update action
export type StudentProfileEditFormState = {
    message?: string | null;
    errors?: z.ZodIssue[];
    fieldErrors?: z.inferFlattenedErrors<typeof StudentProfileEditSchema>['fieldErrors'];
    success: boolean;
};

// For Linking Parents
export const LinkParentSchema = z.object({
  preschool_id: z.string().uuid(),
  student_id: z.string().uuid(),
  parent_id: z.string().uuid("Parent selection is required."),
  relationship_type: z.string().min(1, "Relationship type is required.").max(50),
  is_primary_contact: z.boolean().default(false),
});
export type LinkParentFormState = { success: boolean; message?: string; errors?: z.inferFlattenedErrors<typeof LinkParentSchema>['fieldErrors']; }; // More precise errors

// For Promoting Student
export const PromoteStudentSchema = z.object({
  preschool_id: z.string().uuid(),
  student_id: z.string().uuid(),
  current_class_id: z.string().uuid(),
  next_class_id: z.string().uuid("Next class assignment is required."),
  next_academic_year_id: z.string().uuid("Next academic year is required."),
  promotion_date: z.string().refine((date) => !isNaN(Date.parse(date)), { message: "Invalid promotion date." }),
  notes: z.string().optional().nullable(),
});
export type PromoteStudentFormState = { success: boolean; message?: string; errors?: z.inferFlattenedErrors<typeof PromoteStudentSchema>['fieldErrors']; };

// For Deactivating/Withdrawing Student
export const UpdateStudentStatusSchema = z.object({
  preschool_id: z.string().uuid(),
  student_id: z.string().uuid(),
  new_status: z.string().min(1, "New status is required."),
  effective_date: z.string().refine((date) => !isNaN(Date.parse(date)), { message: "Invalid effective date." }),
  reason: z.string().optional().nullable(),
});

export type UpdateStudentStatusFormState = { success: boolean; message?: string; errors?: z.inferFlattenedErrors<typeof UpdateStudentStatusSchema>['fieldErrors']; };