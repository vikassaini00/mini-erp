// src/lib/schemas/studentProfileSchema.ts

import { z } from "zod";

// A list of possible student statuses. Using an enum is safer than a free string.
export const STUDENT_STATUSES = [
  'Pending Admission', 
  'Enrolled', 
  'On Hold', 
  'Withdrawn',
  'Graduated'
] as const;

// =======================================================================
// 1. Schema for editing a student's full profile
// =======================================================================
export const StudentProfileEditSchema = z.object({
  // IDs for targeting the update
  student_id: z.string().uuid("A valid Student ID is required."),
  preschool_id: z.string().uuid("A valid Preschool ID is required."),

  // Personal Details
  first_name: z.string().min(2, "First name must be at least 2 characters."),
  last_name: z.string().min(2, "Last name must be at least 2 characters."),
  date_of_birth: z.string().min(1, "Date of birth is required."), // Comes as string from <input type="date">
  gender: z.string().optional().nullable(),
  blood_group: z.string().optional().nullable(),
  nationality: z.string().optional().nullable(),
  aadhar_number: z.string().optional().nullable(),
  
  // Enrollment Details
  class_id: z.string().uuid("A valid class must be selected.").optional().nullable(),
  enrollment_date: z.string().optional().nullable(),
  profile_image_url: z.string().url("Must be a valid URL.").optional().nullable(),
  
  // Medical & Emergency Details
  allergies: z.string().optional().nullable(),
  medical_conditions: z.string().optional().nullable(),
  emergency_contact_name: z.string().optional().nullable(),
  emergency_contact_phone: z.string().optional().nullable(),
  
  // Administrative Details
  notes: z.string().optional().nullable(),
  remarks: z.string().optional().nullable(),
});

// We can infer the TypeScript type directly from the schema
export type StudentProfileEditData = z.infer<typeof StudentProfileEditSchema>;


// =======================================================================
// 2. Schema for the specific action of updating a student's status
// =======================================================================
export const UpdateStudentStatusSchema = z.object({
  student_ids: z.array(z.string().uuid()).min(1, "At least one student must be selected."),
  preschool_id: z.string().uuid(),
  new_status: z.enum(STUDENT_STATUSES),
});

export type UpdateStudentStatusData = z.infer<typeof UpdateStudentStatusSchema>;


// =======================================================================
// 3. Schema for the specific action of promoting students to a new class
// =================================A======================================
export const PromoteStudentSchema = z.object({
  student_ids: z.array(z.string().uuid()).min(1, "At least one student must be selected for promotion."),
  preschool_id: z.string().uuid(),
  new_class_id: z.string().uuid("A destination class must be selected."),
  // Optional: You might want to update their academic year at the same time
  new_academic_year_id: z.string().uuid().optional().nullable(),
});

export type PromoteStudentData = z.infer<typeof PromoteStudentSchema>;