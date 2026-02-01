// src/lib/types/adminTypes.ts

/**
 * =======================================================================
 *  TYPE DEFINITIONS FOR THE ADMIN PORTAL
 * =======================================================================
 * 
 * This file centralizes all TypeScript types related to the Admin Portal,
 * including layout data, form data, and data structures for various modules.
 */


// -----------------------------------------------------------------------
//   TYPES FOR THE MAIN ADMIN LAYOUT
// -----------------------------------------------------------------------

/**
 * @description The core data required to render the main AdminLayout shell.
 * It authenticates the admin and provides their essential information.
 */
export interface AdminLayoutData {
  staffId: string;        // The staff_id of the admin
  adminFirstName: string;
  adminLastName: string;
  adminRole: string;      // The specific role, e.g., 'Admin', 'Super Admin'
  preschoolId: string;    // The UUID of the preschool from the admin's staff record
  preschoolName: string;
  profileImageUrl?: string | null;
}


// -----------------------------------------------------------------------
//   TYPES FOR THE COMMUNICATION MODULE
// -----------------------------------------------------------------------

/**
 * @description Represents a class as a potential recipient in the message composer.
 */
export interface ClassRecipient {
  id: string;
  name: string;
}

/**
 * @description Represents a parent as a potential recipient, with child context.
 */
export interface ParentRecipient {
  id: string;
  name: string;
  child_name: string;
}

/**
 * @description Represents a staff member as a potential recipient.
 */
export interface StaffRecipient {
  id: string;
  name: string;
  role: string;
}

/**
 * @description The complete data structure holding all possible recipients
 * for the communication form dropdowns.
 */
export interface RecipientData {
  classes: ClassRecipient[];
  parents: ParentRecipient[];
  staff: StaffRecipient[];
}


// Add more types for other admin modules here as you build them.