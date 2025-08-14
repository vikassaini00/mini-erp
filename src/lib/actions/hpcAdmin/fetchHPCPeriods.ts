// src/lib/actions/hpcAdmin/fetchHPCPeriods.ts
"use server";

// ✅ FIX: Server Actions should use the `server` client.
import { createClient } from "@/lib/supabase/server";
import type { HPCPeriodOption } from "@/lib/types/hpcTypes";

export async function fetchAvailableHPCPeriodsAction(
  preschoolId: string
): Promise<HPCPeriodOption[]> {
  const supabase = await createClient(); // Use server client
  try {
    const { data, error } = await supabase
      .from("academic_term")
      .select("term_id, name, start_date")
      .eq("preschool_id", preschoolId)
      .order("start_date", { ascending: false });

    if (error) {
      console.error("Error fetching HPC periods:", error);
      return [];
    }

    return (data || []).map((term) => ({
      value: term.term_id,
      label: term.name,
    }));
  } catch (e) {
    console.error("Unexpected error fetching HPC periods:", e);
    return [];
  }
}