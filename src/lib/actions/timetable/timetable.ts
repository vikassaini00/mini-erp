"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// --- Data Fetching Action ---
export async function getTimetableDataForClass(classId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_timetable_for_class', { p_class_id: classId });
  if (error) {
    console.error("Error fetching timetable data:", error);
    return [];
  }
  return data;
}

// --- Mutation Actions ---
const entrySchema = z.object({
  entry_id: z.string().uuid().optional().nullable(),
  preschool_id: z.string().uuid(),
  class_id: z.string().uuid(),
  subject_id: z.string().uuid(),
  teacher_id: z.string().uuid().nullable(),
  day_of_week: z.number().int().min(1).max(5),
  start_time: z.string(), // e.g., "09:00"
  end_time: z.string(),
  room_number: z.string().optional().nullable(),
});

export async function upsertTimetableEntryAction(entryData: unknown) {
  const validation = entrySchema.safeParse(entryData);
  if (!validation.success) {
    return { success: false, error: "Invalid data provided." };
  }

  const supabase = await createClient();
  const { error, data: entryId } = await supabase.rpc('upsert_timetable_entry', { p_entry: validation.data });

  if (error) {
    console.error("Error upserting timetable entry:", error);
    return { success: false, error: error.message };
  }

  revalidatePath(`/${validation.data.preschool_id}/timetable`);
  return { success: true, entryId };
}

export async function deleteTimetableEntryAction(entryId: string, preschoolId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('timetable_entries').delete().eq('entry_id', entryId);

  if (error) {
    console.error("Error deleting timetable entry:", error);
    return { success: false, error: error.message };
  }
  
  revalidatePath(`/${preschoolId}/timetable`);
  return { success: true };
}