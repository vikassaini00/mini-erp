"use server";
import { createClient } from "@/lib/supabase/server";
import type { ClassFilterItem } from "@/lib/types/feeTypes";

export async function fetchClassesForAdmissionFilter(
  preschoolId: string
): Promise<ClassFilterItem[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('class')
      .select('class_id, name')
      .eq('preschool_id', preschoolId)
      .eq('is_active', true)
      .order('name', { ascending: true });
    
    if (error) {
        console.error("Error fetching classes for filter:", error);
        return [];
    }
    return (data || []).map(c => ({ id: c.class_id, name: c.name }));
}