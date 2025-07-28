// src/lib/schemas/admissionSchemas.ts
import { z } from "zod";

export const FullAdmissionSchema = z.object({
  preschoolId: z.string().uuid(),
  recordedByStaffId: z.string().uuid(),
  // Student
  studentFirstName: z.string().min(1, "Student first name is required."),
  studentLastName: z.string().min(1, "Student last name is required."),
  studentDob: z.string(),
  studentGender: z.string(),
  classId: z.string().uuid("A class must be assigned."),
  enrollmentDate: z.string(),
  studentStatus: z.enum(['Enrolled', 'Admitted', 'Prospective']), // Add other statuses from your ENUM
  // Parent
  parent1FirstName: z.string().min(1, "Parent first name is required."),
  parent1LastName: z.string().min(1, "Parent last name is required."),
  parent1Email: z.string().email("A valid parent email is required."),
  parent1Phone: z.string().min(1, "Parent phone is required."),
  parent1Relationship: z.string().min(1, "Parent relationship is required."),
  // Financial
  feeStructureId: z.string().uuid("A fee structure must be selected."),
});

export const UpdateApplicationDetailsSchema = z.object({
  preschoolId: z.string().uuid(),
  admissionId: z.string().uuid(),
  // All fields are optional
  application_status: z.string().optional(),
  interview_date: z.string().optional().nullable(),
  interview_notes: z.string().optional().nullable(),
  remarks: z.string().optional().nullable(),
});