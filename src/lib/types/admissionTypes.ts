// src/lib/types/admissionTypes.ts
import { z } from "zod";
import { FullAdmissionSchema } from "@/lib/schemas/admissionSchemas";
// Shared status type
export type ApplicationStatus = 'Pending' | 'Under Review' | 'Interview Scheduled' | 'Waitlisted' | 'Approved' | 'Rejected' | 'Enrolled';
export type FullAdmissionFields = z.infer<typeof FullAdmissionSchema>;

import type { Database } from './database.types';

// The raw data from the `admission` table, fetched on the server page
export type AdmissionDataForEnrollment = Database['public']['Tables']['admission']['Row'];

// A specific type for the stops, as they are nested
type TransportStop = Database['public']['Tables']['transport_stops']['Row'];

// The shape of the `formData` prop, which contains data for dropdowns
export interface EnrollmentFormData {
  availableClasses: Array<{ class_id: string; name: string; }>;
  availableFeeStructures: Array<{ fee_structure_id: string; name: string; }>;
  availableTransportRoutes: Array<{ route_id: string; route_name: string; stops: TransportStop[] }>;
  requiredDocuments: Array<{ doc_type_id: string; name: string; is_mandatory: boolean }>;
}
// For the Admin Admissions List Page
export interface AdmissionApplicationItem {
  admission_id: string;
  student_name_guess: string;
  parent_name_guess: string;
  parent_email_guess: string;
  target_class_name?: string | null;
  application_date: string;
  status: ApplicationStatus;
  interview_date?: string | null;
  student_id?: string | null;
}

// For the Single Admission Detail Page (Admin)
export interface AdmissionApplicationDetails {
  admission_id: string;
  preschool_id: string;
  child_first_name: string;
  child_last_name: string;
  child_dob: string;
  child_gender?: string;
  parent1_full_name: string;
  parent1_email: string;
  parent1_phone: string;
  parent1_relationship: string;
  remarks: string | null;
  target_class_id?: string;
  target_class_name?: string;
  application_date: string;
  application_status: ApplicationStatus;
  interview_date?: string | null;
  interview_notes?: string | null;
  student_id?: string | null;
}

// --- NEW ---
// Type for the items in the new "Pending Applications" list
export interface PendingApplicationItem {
  id: string; // This is the ID from the 'applications' table
  student_name_guess: string;
  parent_name_guess: string;
  application_date: string;
}

// --- ADDED FROM PREVIOUS STEP ---
// State for the v2 public application form submission
export type PublicApplicationFormState = {
  success: boolean;
  message?: string;
  referenceNumber?: string; 
  errors?: {
    [key: string]: string | undefined;
  };
};

// State for the v2 application status tracking form
export type PublicTrackStatusState = {
  found: boolean;
  message?: string;
  studentName?: string;
  applicationDate?: string;
  status?: ApplicationStatus | string;
};
// For inserting a new application from public form
export interface AdmissionApplicationInsert {
  child_first_name: string;
  child_last_name: string;
  child_dob: string;
  child_gender?: string;
  parent1_full_name: string;
  parent1_email: string;
  parent1_phone: string;
  parent1_relationship: string;
  target_class_id?: string;
}
export type AdmissionFormActionState = {
  success: boolean;
  message?: string;
  studentId?: string;
  admissionId?: string; 
  errors?: Partial<Record<keyof FullAdmissionFields, string>>;
};