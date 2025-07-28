"use server";

import { createClient } from "@/lib/supabase/server";
import type { AdminParentProfileData } from "@/lib/types/parentTypes";
// ✅ Import the base Parent type
import type { Parent } from "@/lib/types/parentTypes";

// This type describes the nested 'student' part of the query result
type RawStudentLink = {
  student: {
    student_id: string;
    first_name: string;
    last_name: string;
    class: { name: string } | null;
  } | null; // Student can be null if the join fails
};

// ✅ FIX: Define RawParentData as an extension of the base Parent table type.
// This guarantees it has all required properties like created_at, updated_at, etc.
type RawParentData = Parent & {
  children: RawStudentLink[];
};

export async function getAdminParentProfileById(
  preschoolId: string,
  parentId: string
): Promise<AdminParentProfileData | null> {
  const supabase = await createClient();

  // Your .select() statement needs to include all fields from the Parent table.
  // Using `*` is the easiest way to ensure this.
  const { data, error } = await supabase
    .from("parent")
    .select(`
      *, 
      children:student_parent(
        student:student_id(
          student_id,
          first_name,
          last_name,
          class:class_id(name)
        )
      )
    `)
    .eq("preschool_id", preschoolId)
    .eq("parent_id", parentId)
    .single<RawParentData>();

  if (!data || error) {
    console.error("Error fetching parent profile:", error?.message);
    return null;
  }

  // Map the raw children data to the formatted shape
  const children = data.children?.map((c) => {
    // Add a check in case the nested student is null
    if (!c.student) return null;
    return {
      student_id: c.student.student_id,
      name: `${c.student.first_name} ${c.student.last_name}`,
      class_name: c.student.class?.name ?? "Unassigned",
    };
  }).filter(Boolean as unknown as <T>(value: T | null) => value is T); // Filter out any nulls

  const result: AdminParentProfileData = {
    ...data,
    children,
  };

  return result;
}