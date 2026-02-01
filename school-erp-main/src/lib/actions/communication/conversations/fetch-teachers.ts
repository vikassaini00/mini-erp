"use server";

import { createClient } from "@/lib/supabase/server";
import { isValidUUID } from "../utils";

// Define the shape of the data we will return
export interface TeacherOption {
  staff_id: string;
  first_name: string;
  last_name: string;
}

/**
 * Fetches a list of active staff members with the 'teacher' role for a given preschool.
 * This is used to populate the "To:" dropdown for parents sending a new message.
 */
export async function getTeacherListForParentsAction(
  preschoolId: string
): Promise<TeacherOption[]> {
  if (!isValidUUID(preschoolId)) {
    console.error("[getTeacherList] Invalid preschoolId provided.");
    return [];
  }

  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from("staff")
      .select("staff_id, first_name, last_name")
      .eq("preschool_id", preschoolId)
      .eq("role", "teacher")
      .eq("is_active", true)
      .order("first_name", { ascending: true })
      .order("last_name", { ascending: true });

    if (error) {
      console.error("Error fetching teacher list for parents:", error);
      return [];
    }

    return data || [];
  } catch (e: unknown) {
    const message =
      e instanceof Error ? e.message : "Unknown error in getTeacherListForParentsAction";
    console.error("Unexpected error in getTeacherListForParentsAction:", message);
    return [];
  }
}
