"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// --- Schema for validation ---
const UpdateLessonPlanSchema = z.object({
  planId: z.string().uuid(),
  title: z.string(),
  week_start_date: z.string(), // ISO date
  week_end_date: z.string(),   // ISO date
  notes: z.string().nullable(),

  items: z.array(
    z.object({
      id: z.string().uuid().optional(), // optional if new
      day_of_week: z.enum([
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
      ]),
      activity_title: z.string(),
      description: z.string().nullable(),
      learning_outcome: z.string().nullable(),
      resource_url: z.string().url().nullable(),
      is_new: z.boolean().optional(),
      is_deleted: z.boolean().optional()
    })
  )
});

export async function updateLessonPlanAction(formData: unknown): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const parsed = UpdateLessonPlanSchema.safeParse(formData);

  if (!parsed.success) {
    console.error("Validation failed:", parsed.error.format());
    return { success: false, error: "Invalid input" };
  }

  const { planId, title, week_start_date, week_end_date, notes, items } = parsed.data;

  try {
    // 1. Update base plan
    const { error: updateError } = await supabase
      .from("lesson_plans")
      .update({
        title,
        week_start_date,
        week_end_date,
        notes
      })
      .eq("id", planId);

    if (updateError) throw updateError;

    // 2. Handle items
    for (const item of items) {
      if (item.is_deleted && item.id) {
        await supabase.from("lesson_plan_items").delete().eq("id", item.id);
      } else if (item.is_new) {
        await supabase.from("lesson_plan_items").insert({
          lesson_plan_id: planId,
          ...item
        });
      } else if (item.id) {
        const { id,  ...updateData } = item;
        await supabase.from("lesson_plan_items").update(updateData).eq("id", id);
      }
    }

    return { success: true };
  } catch (e) {
    const errorMsg = e instanceof Error ? e.message : "Unknown error";
    console.error("Failed to update lesson plan:", errorMsg);
    return { success: false, error: errorMsg };
  }
}
