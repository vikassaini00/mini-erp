// src/lib/actions/academicYearActions.ts
"use server";

import { createClient } from "@/lib/supabase/component";

// --- Final Interface used by the app ---
export interface AcademicTermItem {
  term_id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active_for_data_entry?: boolean;
  academic_year_name: string;
}

// --- Raw data structure from Supabase query ---
interface RawAcademicTerm {
  term_id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active_for_data_entry?: boolean;
  academic_year?: { year_name: string }[] | null;
}

// --- Main Function ---
export async function getAcademicTermsForPreschool(
  preschoolId: string
): Promise<AcademicTermItem[]> {
  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from("academic_term")
      .select(
        `term_id, name, start_date, end_date, is_active_for_data_entry, academic_year:academic_year_id (year_name)`
      )
      .eq("preschool_id", preschoolId)
      .order("start_date", { ascending: false });

    if (error) {
      console.error("[ACADEMIC_ACTION] Error fetching academic terms:", error);
      return [];
    }

    const terms: AcademicTermItem[] = (data || []).map((term: RawAcademicTerm) => ({
      term_id: term.term_id,
      name: term.name,
      start_date: term.start_date,
      end_date: term.end_date,
      is_active_for_data_entry: term.is_active_for_data_entry,
      academic_year_name:
        term.academic_year && term.academic_year.length > 0
          ? term.academic_year[0].year_name
          : "",
    }));

    return terms;
  } catch (e) {
    console.error("[ACADEMIC_ACTION] Unexpected error fetching academic terms:", e);
    return [];
  }
}
