/**
 * src/lib/types/feeTypes.ts
 *
 * This is the single, authoritative source of truth for all data structures
 * related to the fees and finance modules. It has been audited and refactored
 * to remove duplicates and align with the `database.types.ts` schema.
 */

import type { Database, Tables } from './database.types';

// =====================================================================
// 1. CORE & UTILITY TYPES (Single Source of Truth)
// =====================================================================

/** Represents a single row from the `student_fee_dues` table. This is the primary type for any fee due. */
export type FeeDue = Database['public']['Tables']['student_fee_dues']['Row'];
export type Payment = Database['public']['Tables']['payments']['Row'];
export type WaiverRequest = Database['public']['Tables']['waiver_requests']['Row'];


/** Represents the status of a fee due. */
export type DueStatus = "Due" | "Paid" | "Waived" | "Overdue" | "Partially Paid";

/** Represents a student row for general use. */
export type Student = Tables<'student'>;

/** Represents a class for use in filter dropdowns. */
export interface ClassFilterItem {
  id: string;
  name: string;
}

export interface FeeStructureItemData {
  id?: string; // a temporary client-side ID or the real DB ID
  fee_type_id: string;
  amount: number; // Store as number, convert to string only for display
  due_date_logic?: string | null;
}

// The complete shape of the data managed by the form's state
export interface FeeStructureFormData {
  fee_structure_id?: string;
  preschool_id: string;
  name: string;
  description: string;
  academic_year_id: string | null;
  is_active: boolean;
  items: FeeStructureItemData[];
  applied_class_ids: string[];
}

// State object for the `useActionState` hook
export interface FeeStructureFormState {
  success: boolean;
  message: string | null;
  fieldErrors?: Record<string, string[]> | null;
  // We can add the ID of a newly created structure if needed for redirection
  structureId?: string | null;
}


// --- Data-fetching Types ---

export interface FeeTypeOption {
  fee_type_id: string;
  name: string;
}
export interface ClassOption {
  class_id: string;
  name: string;
}
export interface AcademicYearOption {
  academic_year_id: string;
  year_name: string;
}

export interface AdminFeeDueListItem {
  due_id: string;
  student_id: string;
  student_name: string;
  class_name: string | null;
  class_id: string | null;
  fee_component_name: string;
  total_amount_payable: number;
  due_date: string;
  status: 'Paid' | 'Overdue' | 'Partially Paid' | 'Due' | 'Waived'; // Added Waived
  due_reference_number: string | null;
  payment_id_for_receipt: string | null;
}
/** Represents a student for selection in lists or comboboxes. */
export interface StudentSelectItem {
  student_id: string;
  first_name: string;
  last_name: string;
  class_name?: string | null;
}

export interface ReceiptPayment {
  // From payments table
  receipt_number: string;
  amount_paid_paisa: number;
  payment_mode: string;
  transaction_reference: string | null;
  payment_date: string;
  
  preschool: {
    id: string;
    name: string;
    address: string | null;
    logo_url: string | null;
  };
  // or Date, depending on how you handle dates

  // From student table + joined class name
  student: {
    first_name: string;
    last_name: string;
    class_name: string | null;
  } | null;

  // From staff table
  staff: {
    first_name: string;
    last_name: string;
  } | null;

  // From payment_allocations and nested joins
  allocations: {
    amount_allocated_paisa: number;
    due: {
      ad_hoc_description: string | null;
      due_date: string; // or Date
      fee_structure_item: {
        fee_type: {
          name: string;
        } | null;
      } | null;
    } | null;
  }[];
}

export interface StudentFeeDueItem extends Tables<'student_fee_dues'> {
  // Add any extra joined properties here if your action adds them
  fee_component_name?: string;
}

// This is the type for the Admin Fee Dues list page.
export interface AdminFeeDueListItem {
  due_id: string;
  student_id: string;
  student_name: string;
  class_name: string | null;
  class_id: string | null;
  fee_component_name: string;

  total_amount_payable: number;
  due_date: string;
  status: 'Paid' | 'Overdue' | 'Partially Paid' | 'Due' | 'Waived';
  due_reference_number: string | null;
  payment_id_for_receipt: string | null;
}
/** A client-side-only type for the transformed, unified transaction list on the ledger page. */
export interface LedgerTransaction {
  date: Date;
  description: string;
  type: 'due' | 'payment' | 'late_fee';
  status: string | null;
  debit_paisa: number;
  credit_paisa: number;
  balance_paisa: number;
}


// =====================================================================
// 2. RPC-DRIVEN PAGE & COMPONENT TYPES
// =====================================================================

/**
 * The definitive shape of the data for the Fees Dashboard.
 * This should match the combined output of your dashboard-related RPC functions.
 */
export interface FeesDashboardData {
  preschoolId: string;
  stats: {
    total_outstanding: number; // in paisa
    outstanding_invoice_count: number;
    collected_this_month: number; // in paisa
    collected_last_month: number; // in paisa
    overdue_invoice_count: number;
    overdue_invoice_total: number; // in paisa
    pending_waiver_count: number;
    pending_waiver_total: number; // in paisa
    activeFeeStructures: number;
  };
  monthlyTrend: {
    month_start: string;      // ISO Date String
    total_collected: number;  // in paisa
  }[];
}

/**
 * Represents a single fee due item as returned by an admin list RPC (e.g., `get_admin_fee_dues_list`).
 * Contains joined data like student and class names.
 */
export interface AdminFeeDueItem {
  due_id: string;
  student_id: string;
  student_name: string;
  class_name: string | null;
  fee_component_name: string;
  due_reference_number: string | null;
  total_amount_payable: number; // Note: Ensure your RPC returns this in a consistent unit (rupees or paisa)
  due_date: string;
  status: DueStatus;
  payment_id_for_receipt: string | null;
}

/**
 * Represents a single fee due item fetched for the payment allocation form.
 * Matches the output of `get_dues_for_payment` RPC.
 */
export interface FeeDueForPayment {
  due_id: string;
  fee_component_name: string;
  due_date: string;
  balance_paisa: number;
}

/**
 * Represents a single payment record for the main "Payment History" admin table.
 * Matches the output of `get_payment_history_with_joins` RPC.
 */
export interface AdminPaymentHistoryItem {
  payment_id: string;
  receipt_number: string | null;
  student_id: string;
  student_name: string;
  class_name: string | null;
  amount_paid_paisa: number;
  payment_date: string;
  payment_mode: string;
  transaction_reference: string | null;
  recorded_by: string;
}

/**
 * The definitive data structure for the Student Ledger page.
 * This perfectly matches the JSON output of the `get_student_fee_ledger` RPC function.
 */
export interface StudentLedgerData {
  student: {
    student_id: string;
    first_name: string;
    last_name: string;
    class_name: string | null;
  } | null; // Student can be null if not found
  summary: {
    total_billed_paisa: number;
    total_paid_paisa: number;
    total_outstanding_paisa: number;
  };
  dues: FeeDue[];       // Uses the single, authoritative FeeDue type
  payments: Payment[];  // Uses the single, authoritative Payment type
}

/**
* The specific data structure required for generating a payment receipt.
*/
export interface ReceiptData {
  payment_id: string;
  receipt_number: string | null;
  amount_paid_paisa: number;
  payment_mode: string;
  transaction_reference: string | null;
  payment_date: string;
  student: {
    first_name: string;
    last_name: string;
    class_name: string | null;
  } | null;
  staff: {
    first_name: string;
    last_name: string;
  } | null;
  allocations: {
    amount_allocated_paisa: number;
    due: {
      due_date: string;
      description: string; // The RPC should provide a single description field
    };
  }[];
}


// =====================================================================
// 3. FORM & ACTION STATE TYPES
// =====================================================================

/** Defines the shape of the input for creating an ad-hoc fee. */
export interface AdHocFeeDueInput {
  studentId: string;
  feeTypeId: string;
  description: string;
  amount: number; // in Rupees
  dueDate: string;
}

/** The data shape for the Late Fee Settings form. */
export type LateFeeSettings = Database['public']['Tables']['late_fee_settings']['Row'];

/** Defines the state object for the Late Fee Settings form. */
export type LateFeeSettingsFormState = {
  success: boolean;
  message?: string;
  errors?: Partial<Record<keyof LateFeeSettings, string[]>>;
};

export type LedgerPayment = Payment;

export type LedgerFeeDue = FeeDue;

export interface StudentFeeSummary {
  total_fees_due: number; // Assuming this is in Rupees from the RPC
  total_paid: number;     // Assuming this is in Rupees
  outstanding_balance: number; // Assuming this is in Rupees
}
