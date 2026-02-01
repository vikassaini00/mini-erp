import type { Database, Tables } from './database.types'; // Adjust the import path if needed

// ====================================================================
// CORE, REUSABLE TYPES
// ====================================================================

export type ParentFromDB = Database['public']['Functions']['get_parents_list']['Returns'][number];
export type Parent = Tables<'parent'>;


export interface FormattedChild {
  student_id: string;
  name: string; // Combined first and last name
  class_name: string;
}

// ====================================================================
// ADMIN-FACING TYPES
// ====================================================================

/**
 * The complete data structure for the Admin Parent Profile page.
 * It extends the base Parent type with a formatted list of their children.
 * This is the ONLY definition of AdminParentProfileData.
 */
export type AdminParentProfileData = Parent & {
  children: FormattedChild[];
};

/**
 * Represents a single parent in the main admin list view.
 */
export interface ParentListItem {
  parent_id: string;
  name: string; // Combined first + last name
  email: string | null;
  phone_number: string;
  is_active: boolean | null;
  children_names: string; // e.g., ["Priya Sharma", "Rohan Sharma"]
}


/**
 * Represents the state object for the parent profile update server action.
 * This is for use with `useActionState`.
 */
export interface UpdateParentProfileState {
  success: boolean;
  message: string;
  errors?: Record<string, string[] | undefined>;
}


// ====================================================================
// PARENT-FACING TYPES (for the Parent Dashboard)
// ====================================================================

/**
 * Represents a single child's info, used for the student selector in the parent layout.
 */
export interface ChildInfoForLayout {
  student_id: string;
  first_name: string;
  last_name: string;
  profile_image_url: string | null;
}

/**
 * Essential data needed for the main parent layout (sidebar, header).
 */
export interface ParentLayoutData {
  parentId: string;
  parentFirstName: string;
  parentLastName: string; // <-- Added to fix the 'parentLastName' error
  parentProfileImageUrl?: string | null;
  preschoolId: string;
  preschoolName: string;
  childrenInfo: ChildInfoForLayout[];
}

// ====================================================================
// PARENT FEES MODULE TYPES
// ====================================================================

/**
 * Represents a single fee due item in the parent's fee breakdown.
 */
export interface ParentFeeDueItem {
  due_id: string;
  description: string;
  due_date: string;
  status: 'Paid' | 'Due' | 'Overdue' | 'Partially Paid' | 'Waived';
  original_paisa: number;
  discount_paisa: number;
  late_fee_paisa: number;
  payable_paisa: number;
  paid_paisa: number;
  balance_paisa: number;
}

/**
 * Represents the summary card data on the parent's fee page.
 */
export interface ParentFeeSummary {
  total_billed_paisa: number;
  total_paid_paisa: number;
  total_outstanding_paisa: number;
  total_late_fees_paisa: number;
}

/**
 * The complete data structure for a single student's fee details, as seen by the parent.
 */
export interface FeeDetailsForParent {
  student_id: string;
  student_name: string;
  summary: ParentFeeSummary;
  dues: ParentFeeDueItem[];
}

// ====================================================================
// PARENT HEALTH MODULE TYPES
// ====================================================================

/**
 * Represents a single vaccination record for a child.
 */
export interface VaccinationRecord {
  vaccination_id: string;
  vaccine_name: string;
  status: 'completed' | 'skipped' | 'upcoming' | 'overdue';
  due_date: string;
  administered_on: string | null;
  notes_by_parent: string | null;
}