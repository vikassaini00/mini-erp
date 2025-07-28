"use server";

import { createClient as createComponentClient } from "@/lib/supabase/server";
import type { ClassFilterItem } from "@/lib/types/feeTypes";
import { isValidUUID } from "../utils";

/**
 * Fetches class options for dropdown filters (used in fee filter UIs).
 */
export async function fetchClassFilterOptions(preschoolId: string): Promise<ClassFilterItem[]> {
  if (!isValidUUID(preschoolId)) return [];

  const supabase = await createComponentClient();

  const { data, error } = await supabase
    .from("class")
    .select("class_id, name")
    .eq("preschool_id", preschoolId)
    .order("name");

  if (error) {
    console.error(`[fetchClassFilterOptions] Supabase error for preschool ${preschoolId}:`, error.message ?? error);
    return [];
  }

  if (!data || !Array.isArray(data)) {
    console.warn(`[fetchClassFilterOptions] No class data found for preschool ${preschoolId}`);
    return [];
  }

  return data.map((cls) => ({
    id: cls.class_id,
    name: cls.name,
  }));
}
