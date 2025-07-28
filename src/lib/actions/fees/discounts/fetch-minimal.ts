"use server";

import { createClient as createComponentClient } from "@/lib/supabase/server";
// Assuming you have a 'utils' file in the same directory or adjust the path.
// For example: import { isValidUUID } from "@/lib/utils";
import { isValidUUID } from "../utils";

// ✅ ADD 'export' HERE
export interface MinimalDiscount {
  discount_id: string;
  reason: string;
  type: string;
  value: number;
  is_active: boolean;
  student: {
    student_id: string; // Add this if it's available from your 'student' table
    first_name: string;
    last_name: string;
  } | null;
}

// Rename function to match filename for clarity
export async function getDiscountsForPreschool(preschoolId: string): Promise<MinimalDiscount[]> {
  if (!isValidUUID(preschoolId)) return [];

  const supabase = await createComponentClient();

  const { data, error } = await supabase
    .from("discounts")
    .select(`
      discount_id,
      reason,
      type,
      value,
      is_active,
      student:student_id (
        student_id,
        first_name,
        last_name
      )
    `)
    .eq("preschool_id", preschoolId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching minimal discounts:", error.message);
    return [];
  }

  // The 'data' from Supabase is already well-typed if your schema is set up.
  // Casting 'as' everywhere is often redundant and can hide actual type errors.
  // Let TypeScript infer the types from the query, and only transform what's needed.
  return (data || []).map((row) => ({
    ...row,
    // Supabase returns related records as an array, even for one-to-one.
    // This safely extracts the single student object or sets it to null.
    student: Array.isArray(row.student)
      ? row.student[0] ?? null
      : row.student ?? null,
  }));
}