"use server";

import { createClient } from "@/lib/supabase/component";

export async function getActiveClassesForPreschool(
  preschoolId: string
): Promise<Array<{ class_id: string; name: string; section?: string | null }>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("class")
    .select("class_id, name, section")
    .eq("preschool_id", preschoolId)
    .eq("is_active", true)
    .order("name", { ascending: true });

  return error ? [] : data || [];
}
