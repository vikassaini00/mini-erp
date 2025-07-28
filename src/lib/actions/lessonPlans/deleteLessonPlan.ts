"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// --- Input validation ---
const DeleteLessonPlanSchema = z.object({
  planId: z.string().uuid(),
});

export async function deleteLessonPlanAction(
  input: unknown
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const parsed = DeleteLessonPlanSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input." };
  }

  const { planId } = parsed.data;

  try {
    // Delete the plan – items will cascade due to foreign key
    const { error } = await supabase
      .from("lesson_plans")
      .delete()
      .eq("id", planId);

    if (error) throw error;

    return { success: true };
  } catch (e) {
    const errorMessage = e instanceof Error ? e.message : "Unknown error.";
    console.error("Error deleting lesson plan:", errorMessage);
    return { success: false, error: errorMessage };
  }
}
