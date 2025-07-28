"use server"
import { createClient } from "@/lib/supabase/server";
import type { ClassFilterItem } from "@/lib/types/feeTypes";
export async function fetchClassesForFilterAction(
  preschoolId: string
): Promise<ClassFilterItem[]> {
  
  // ✅ FIX: The createClient() function from lib/supabase/server.ts is synchronous.
  // It MUST NOT be awaited.
  const supabase = await createClient(); 

  try {
    const { data, error } = await supabase
      .from("class")
      .select("class_id, name")
      .eq("preschool_id", preschoolId)
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) {
      // If Supabase returns a specific error, throw it to be handled by the catch block.
      throw error;
    }

    if (!data) {
      // If the query succeeds but returns no data, return an empty array.
      return [];
    }

    // Map the raw database data to the clean ClassFilterItem shape.
    return data.map((c) => ({
      id: c.class_id,
      name: c.name,
    }));
  } catch (error) {
    // This will now log the REAL, detailed error to your server terminal, not just `{}`.
    console.error("Error fetching class filter data:", error);
    
    // Always return an empty array on failure so the UI doesn't crash.
    return []; 
  }
}