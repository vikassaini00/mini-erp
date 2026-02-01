"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { type CategoryFormState } from "@/lib/types/expenseTypes";
import type { ExpenseCategory,ExpenseWithCategory, ExpenseReport } from "@/lib/types/expenseTypes";

// =====================================================================
// CATEGORY ACTIONS
// =====================================================================
export type ExpenseActionResult =
  | { success: true }
  | { success: false; error: string; serverError?: string };


const categorySchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters."),
  description: z.string().optional().nullable(),
});

/**
 * Fetches all active expense categories for a given preschool.
 * @param preschoolId The UUID of the preschool.
 * @returns A promise resolving to an array of expense categories.
 */
export async function getExpenseCategories(preschoolId: string): Promise<ExpenseCategory[]> {
  const supabase = await createClient();
  try {
    const { data, error } = await supabase
      .from('expense_categories')
      .select('*')
      .eq('preschool_id', preschoolId)
      .eq('is_active', true)
      .order('name');
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Database Error (getExpenseCategories):", error);
    return [];
  }
}

/**
 * Creates a new category or updates an existing one.
 */
export async function createOrUpdateExpenseCategory(
  preschoolId: string,
  data: { categoryId?: string; name: string; description?: string }
): Promise<CategoryFormState> { // ✅ Explicit return type
  const supabase = await createClient();
  const validated = categorySchema.safeParse(data);
  
  if (!validated.success) {
    // Return the detailed error object
    return {
      success: false,
      message: "Please correct the errors below.",
      errors: validated.error.flatten().fieldErrors,
    };
  }

  const { categoryId, ...updateData } = data;
  const payload = { ...updateData, preschool_id: preschoolId };

  if (categoryId) {
    const { error } = await supabase.from('expense_categories').update(payload).eq('category_id', categoryId);
    if (error) return { success: false, message: `Update failed: ${error.message}` };
  } else {
    const { error } = await supabase.from('expense_categories').insert(payload);
    if (error) return { success: false, message: `Creation failed: ${error.message}` };
  }

  revalidatePath('/[preschoolIdentifier]/expenses/categories', 'page');
  return { success: true, message: `Category ${categoryId ? 'updated' : 'created'} successfully!` };
}

/**
 * Deletes an expense category.
 */
export async function deleteExpenseCategory(preschoolId: string, categoryId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('expense_categories')
    .delete()
    .eq('category_id', categoryId)
    .eq('preschool_id', preschoolId);
  
  if (error) return { serverError: `Deletion failed: ${error.message}` };
  
  revalidatePath('/[preschoolIdentifier]/expenses/categories', 'page');
  return { success: true };
}

// =====================================================================
// EXPENSE ACTIONS
// =====================================================================

const expenseFormSchema = z.object({
  amount: z.coerce.number().min(0.01, "Amount must be a positive number."),
  description: z.string().min(3, "Description must be at least 3 characters."),
  expense_date: z.coerce.date(),
  category_id: z.string().uuid("Please select a category."),
  payment_mode: z.string().min(3, "Please select a payment mode."),
  vendor_name: z.string().optional().nullable(),
  invoice_url: z.string().url("Please enter a valid URL.").optional().nullable().or(z.literal('')),
});

/**
 * Fetches all expenses for a given preschool, joining with category details.
 * This is the single, authoritative function for this task.
 * @param preschoolId The UUID of the preschool.
 * @returns A promise resolving to an array of expenses with their category name.
 */
export async function getExpenses(preschoolId: string): Promise<ExpenseWithCategory[]> {
  const supabase = await createClient();
  try {
    const { data, error } = await supabase
      .from('expenses')
      .select(`*, expense_categories ( name )`)
      .eq('preschool_id', preschoolId)
      .order('expense_date', { ascending: false });

    if (error) throw error;
    return data as ExpenseWithCategory[];
  } catch (error) {
    console.error("Database Error (getExpenses):", error);
    return [];
  }
}

/**
 * Creates a new expense or updates an existing one.
 */
export async function createOrUpdateExpense(
  preschoolId: string,
  staffId: string,
  payload: z.infer<typeof expenseFormSchema> & { expenseId?: string }
): Promise<ExpenseActionResult> {
  const supabase = await createClient();
  const { expenseId, ...expenseData } = payload;

  // Validate with Zod schema
  const validated = expenseFormSchema.safeParse(expenseData);
  if (!validated.success) {
    const firstError = Object.values(validated.error.flatten().fieldErrors)[0]?.[0];
    return {
      success: false,
      error: firstError || "Invalid data provided. Please check the form.",
    };
  }

  const dataToUpsert = {
    ...validated.data,
    preschool_id: preschoolId,
    recorded_by_staff_id: staffId,
  };

  // Perform insert or update
  if (expenseId) {
    const { error } = await supabase
      .from("expenses")
      .update(dataToUpsert)
      .eq("expense_id", expenseId);

    if (error) {
      return { success: false, error: `Update failed: ${error.message}` };
    }
  } else {
    const { error } = await supabase
      .from("expenses")
      .insert(dataToUpsert);

    if (error) {
      return { success: false, error: `Creation failed: ${error.message}` };
    }
  }

  revalidatePath("/[preschoolIdentifier]/expenses", "page");

  return { success: true };
}
/**
 * Deletes an expense record.
 */
export async function deleteExpense(expenseId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('expenses').delete().eq('expense_id', expenseId);
  
  if (error) return { serverError: `Deletion failed: ${error.message}` };
  
  revalidatePath('/[preschoolIdentifier]/expenses', 'page');
  return { success: true };
}

// =====================================================================
// REPORTING ACTIONS
// =====================================================================

/**
 * Fetches an aggregated expense report for a given date range.
 * This is a wrapper for the `get_expense_summary_by_period` RPC function.
 */
export async function getExpenseReport(
  preschoolId: string,
  startDate: string,
  endDate: string
): Promise<ExpenseReport[]> {
  const supabase = await createClient();
  try {
    const { data, error } = await supabase.rpc('get_expense_summary_by_period', {
      p_preschool_id: preschoolId,
      p_start_date: startDate,
      p_end_date: endDate,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Database Error (getExpenseReport):", error);
    return [];
  }
}