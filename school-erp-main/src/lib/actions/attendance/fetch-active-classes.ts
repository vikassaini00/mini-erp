"use server";
import { createClient } from "@/lib/supabase/server";
import type { ClassBasicInfoForAdmin } from '@/lib/types/attendanceTypes';

export async function fetchAllActiveClassesForPreschool(
  preschoolId: string
): Promise<ClassBasicInfoForAdmin[]> {
  const supabase = await createClient();
  try {
    const { data, error } = await supabase
      .from('class')
      .select('class_id, name')
      .eq('preschool_id', preschoolId)
      .eq('is_active', true)
      .order('name');

    if (error) {
      console.error("Error fetching active classes:", error);
      return [];
    }

    return data || [];
  } catch (e: unknown) {
    console.error("Unexpected error fetching active classes:", e instanceof Error ? e.message : e);
    return [];
  }
}
