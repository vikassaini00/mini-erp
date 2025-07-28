"use server";

import { createClient } from "@/lib/supabase/component";
import type { AcademicYearFilterItem } from "@/lib/types/classTypes";

export async function fetchAcademicYearsForFilterAction(
  preschoolId: string
): Promise<AcademicYearFilterItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("academic_year")
    .select("academic_year_id, year_name")
    .eq("preschool_id", preschoolId)
    .order("start_date", { ascending: false });

  if (error || !data) return [];

  return data.map((ay) => ({
    id: ay.academic_year_id,
    name: ay.year_name,
  }));
}
