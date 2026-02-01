import { z } from "zod";
import type { Tables } from "./database.types"; // Import the base generated types

// --- Base Types ---

// ✅ FIX: The `Tables<'table_name'>` helper directly provides the Row type.
// Do not add ['Row'] at the end.
export type Staff = Tables<'staff'>;
export type StaffSalaryStructure = Tables<'staff_salary_structure'>;

// This table was in your form but not in the database.types file.
// If you add it to your DB and regenerate types, you can change this to:
// export type StaffStatutoryDeductions = Tables<'staff_statutory_deductions'>;
export interface StaffStatutoryDeductions {
  is_pf_applicable: boolean;
  pf_account_number: string | null;
  pf_employee_contribution_percent: number | null;
  is_esi_applicable: boolean;
  esi_account_number: string | null;
  esi_employee_contribution_percent: number | null;
}


// --- Zod Schema and Form Types ---

// This Zod schema is the single source of truth for your staff create/edit form.
export const StaffFormSchema = z.object({
  // IDs
  preschool_id: z.string().uuid(),
  staff_id: z.string().uuid().optional(),

  // Staff fields
  first_name: z.string().min(2, "First name must be at least 2 characters"),
  last_name: z.string().min(2, "Last name must be at least 2 characters"),
  date_of_birth: z.string().optional().nullable(),
  gender: z.string().optional().nullable(),
  email: z.string().email("Invalid email address").optional().or(z.literal('')).nullable(),
  phone_number: z.string().optional().nullable(),
  designation: z.string().optional().nullable(),
  role: z.string().min(1, "Role is required"),
  date_of_joining: z.string().optional().nullable(),
  employee_id: z.string().optional().nullable(),
  
  // Salary fields
  effective_from_date: z.string().min(1, "Effective date is required"),
  basic_salary: z.coerce.number().nonnegative("Salary cannot be negative").optional().nullable(),
  hra: z.coerce.number().nonnegative("HRA cannot be negative").optional().nullable(),
  special_allowance: z.coerce.number().nonnegative("Allowance cannot be negative").optional().nullable(),

  // Statutory fields
  is_pf_applicable: z.preprocess((val) => val === 'on' || val === true, z.boolean()),
  pf_account_number: z.string().optional().nullable(),
  pf_employee_contribution_percent: z.coerce.number().optional().nullable(),
  is_esi_applicable: z.preprocess((val) => val === 'on' || val === true, z.boolean()),
  esi_account_number: z.string().optional().nullable(),
  esi_employee_contribution_percent: z.coerce.number().optional().nullable(),
});

// The combined data type for the onboarding/edit form, inferred from the schema.
export type StaffOnboardingData = z.infer<typeof StaffFormSchema>;

// The state object returned by `createStaffAction` and `updateStaffAction`.
export interface StaffFormState {
  success: boolean;
  message: string | null;
  fieldErrors: z.ZodError<StaffOnboardingData>['formErrors']['fieldErrors'] | null;
  staffId: string | null;
}


// --- List and Other Component Types ---

// A lightweight type for the staff directory list.
export type StaffListItem = Pick<
  Tables<'staff'>, // Use the base Row type
  'staff_id' | 'first_name' | 'last_name' | 'role' | 'email' | 'phone_number'| 'is_active' | 'date_of_joining'
>;