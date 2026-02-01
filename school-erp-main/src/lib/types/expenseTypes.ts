import type { Database } from "@/lib/types/database.types";

// The base type for an expense category, derived from the database
export type ExpenseCategory = Database['public']['Tables']['expense_categories']['Row'];

// Base type for a single expense, derived directly from the database schema.
export type Expense = Database['public']['Tables']['expenses']['Row'];

/**
 * A composite type for displaying expenses in a list or table.
 * It includes the base Expense data plus the nested name of its category.
 */
export interface ExpenseWithCategory extends Expense {
  expense_categories: {
    name: string;
  } | null; // The join can result in null if the category was deleted
}
export interface ExpenseRow {
  expense_id: string;
  amount: number;
  description: string;
  expense_date: string;
  payment_mode: string;
  // ✅ THE FIX IS HERE: `category` is a nested object that can be null
  category: {
    category_id: string;
    name: string;
  } | null;
  staff: {
    first_name: string;
    last_name: string;
  } | null;
  vendor_name?: string | null;
  invoice_url?: string | null;
}

// For joined data returned from query
export interface ExpenseWithRelations extends Expense {
  expense_category?: ExpenseCategory;
  recorded_by_staff?: {
    staff_id: string;
    name: string;
  };
}

export interface ExpenseReport {
  category_id: string;
  category_name: string;
  total_amount: number;
  expense_count: number;
}

export type CategoryFormState = {
  success: boolean;
  message?: string; // For general success/error messages
  errors?: {
    name?: string[];
    description?: string[];
  };
};