// types/gatePassTypes.ts

// In: src/lib/types/gatePassTypes.ts
export type BaseGatePass = Database['public']['Tables']['gate_pass']['Row'];
export type GatePassStatus = 'Pending' | 'Approved' | 'Rejected' | 'Used' | 'Expired';

export interface GatePass {
  id: string;
  preschool_id: string;
  student_id: string;
  parent_id: string;
  pass_type: 'EARLY_DEPARTURE' | 'DELEGATED_PICKUP'; // Make this a strict type
  purpose: string;
  valid_from: string;
  valid_until: string;
  
  // New Approval Fields
  status: GatePassStatus;
  reviewed_by_staff_id?: string | null;
  review_notes?: string | null;
  reviewed_at?: string | null;

  // Deprecate is_used in favor of status
  // is_used: boolean | null; 
  used_at: string | null;
  
  delegated_to_name?: string | null;
  delegated_to_phone?: string | null;
  created_at: string;

  // Add joined data for easier display
  student?: { first_name: string; last_name: string; profile_image_url?: string };
  parent?: { first_name: string; last_name: string; };
  reviewer?: { first_name: string; last_name: string; };
}
export type GatePassWithStudent = {
  id: string;
  pass_type: string;
  purpose: string;
  valid_from: string;
  valid_until: string;
  delegated_to_name: string;
  delegated_to_phone: string;
  created_at: string;
  student: {
    first_name: string;
    last_name: string;
  }[];
  parent: {
    first_name: string;
    last_name: string;
  }[];
};

export type StudentParent = {
  student_id: string;
  first_name: string;
  last_name: string;
  parent_id: string;
  parent_name: string;
};
export type VerificationData = {
  id: string;
  status: string;
  student_name: string;
  student_photo_url: string | null;
  class_name: string | null;
  pickup_person_name: string;
  pickup_person_phone: string | null;
  parent_name: string;
};
// CREATE/REPLACE THIS FILE: src/lib/types/gatePassTypes.ts

import type { Database } from '@/lib/types/database.types'; // Adjust path if necessary

// ====================================================================================
// SECTION 1: Foundational Types & Enums
// These are the core building blocks derived directly from your database schema.
// ====================================================================================



/** The raw data structure of a row in the `gate_pass` table. */

// ====================================================================================
// SECTION 2: Server Action PAYLOAD Types
// These define the exact data that client components must send TO server actions.
// ====================================================================================

/** Data required to create a new gate pass request. */
export type CreateGatePassPayload = {
  preschool_id: string;
  student_id: string;
  parent_id: string;
  parent_name: string;
  student_name: string;
  pass_type: 'gate' | 'pickup'; 
  purpose: string;
  delegated_to_name?: string | null;
  delegated_to_phone?: string | null;
};

/** Data required for an admin to approve or reject a pass. */
export type ReviewGatePassPayload = {
  passId: string;
  preschoolId: string;
  parentId: string;
  studentName: string;
  decision: 'Approved' | 'Rejected';
  reviewNotes?: string | null;
};


// ====================================================================================
// SECTION 3: Server Action RETURN Types & Component Props
// These define the shape of data returned FROM server actions, used to render UIs.
// ====================================================================================

/**
 * The data structure for the student dropdown, containing all necessary IDs and names.
 * Used in both the Parent and Admin forms.
 */
export type StudentParentSelectData = {
  student_id: string;
  student_name: string;
  parent_id: string;
  parent_name: string;
};

/** 
 * The full gate pass object with student and parent details, as seen by an Admin.
 */
export type GatePassForAdmin = BaseGatePass & {
  student: {
    first_name: string;
    last_name: string;
  };
  parent: {
    first_name: string;
    last_name: string;
  };
};

/**
 * The gate pass object with student details, as seen by a Parent.
 */
export type GatePassForParent = BaseGatePass & {
  student: {
    first_name: string;
    last_name: string;
  };
};

/**
 * The specific, flattened data structure needed for the Security Scanner UI.
 */
export type GatePassWithDetails = BaseGatePass & {
  student: {
    first_name: string;
    last_name: string;
    profile_image_url: string | null;
    class: {
      name: string;
    } | null;
  };
  parent: {
    first_name: string;
    last_name: string;
  };
};