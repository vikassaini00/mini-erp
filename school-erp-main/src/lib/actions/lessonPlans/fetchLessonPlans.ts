"use server";

import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/types/database.types";
import type { LessonPlanWithClass } from "@/lib/types/lessonPlans";

// ✅ FIX: Define the 'class' property as an array of objects to match the Supabase response.
type RawLessonPlanData = Pick<
  Tables<'lesson_plans'>,
  'id' | 'title' | 'week_start_date' | 'week_end_date' | 'class_id'
> & {
  // Supabase returns one-to-one joins as an array by default.
  class: { name: string }[] | null; 
};


/**
 * Fetches lesson plans for a preschool, optionally filtered by class.
 */
export async function fetchLessonPlans(
  preschoolId: string,
  classId?: string | null
): Promise<LessonPlanWithClass[]> {
  const supabase = await createClient();

  const query = supabase
    .from("lesson_plans")
    .select(`
      id,
      title,
      week_start_date,
      week_end_date,
      class_id,
      class(name)
    `)
    .eq("preschool_id", preschoolId)
    .order("week_start_date", { ascending: false });

  if (classId) {
    query.eq("class_id", classId);
  }

  const { data, error } = await query;

  if (error || !data) {
    console.error("Failed to fetch lesson plans:", error?.message);
    return [];
  }

  // Now the `plan` parameter correctly matches the shape of the data from Supabase.
  return data.map((plan: RawLessonPlanData) => ({
    id: plan.id,
    title: plan.title,
    week_start_date: plan.week_start_date,
    week_end_date: plan.week_end_date,
    class_id: plan.class_id,
    // ✅ FIX: Safely access the first element of the 'class' array.
    class_name: (plan.class && plan.class.length > 0) ? plan.class[0].name : "Unknown",
  }));
}