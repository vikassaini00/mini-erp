"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
// ✅ Import the 'Insert' type for the lesson_plans table
import type { TablesInsert } from "@/lib/types/database.types";

// --- Input validation schema (Your Zod schema is excellent) ---
const LessonPlanSchema = z.object({
  preschool_id: z.string().uuid(),
  class_id: z.string().uuid(),
  teacher_id: z.string().uuid().optional().nullable(),
  title: z.string().min(3),
  week_start_date: z.string().date(),
  week_end_date: z.string().date(),
  notes: z.string().optional(),
  items: z.array(
    z.object({
      day_of_week: z.string(),
      activity_title: z.string(),
      description: z.string().optional(),
      learning_outcome: z.string().optional(),
      resource_url: z.string().url().optional(),
    })
  ),
});

export type CreateLessonPlanInput = z.infer<typeof LessonPlanSchema>;

export async function createLessonPlanAction(
  input: CreateLessonPlanInput
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const parsed = LessonPlanSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: JSON.stringify(parsed.error.format()) };
  }

  const {
    preschool_id,
    class_id,
    teacher_id,
    title,
    week_start_date,
    week_end_date,
    notes,
    items,
  } = parsed.data;

  // ✅ FIX: Use the specific 'TablesInsert' type instead of Record<string, any>
  const lessonPlanInsert: TablesInsert<'lesson_plans'> = {
    preschool_id,
    class_id,
    title,
    week_start_date,
    week_end_date,
    notes,
    // teacher_id is initially omitted
  };

  // Conditionally add the teacher_id if it exists
  if (teacher_id) {
    lessonPlanInsert.teacher_id = teacher_id;
  }

  const { data: plan, error: planError } = await supabase
    .from("lesson_plans")
    .insert(lessonPlanInsert) // Supabase correctly handles the single object here
    .select("id")
    .single();

  if (planError) {
    return { success: false, error: planError.message };
  }

  const lesson_plan_id = plan.id;

  const itemInserts = items.map((item) => ({
    ...item,
    lesson_plan_id,
  }));

  const { error: itemsError } = await supabase
    .from("lesson_plan_items")
    .insert(itemInserts);

  if (itemsError) {
    // You might want to consider deleting the just-created lesson plan here for consistency
    return { success: false, error: itemsError.message };
  }

  return { success: true };
}