// File: src/lib/actions/parent/fetch-profile-for-admin.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import type { AdminParentProfileData } from "@/lib/types/parentTypes";
import { type Database } from "@/lib/types/database.types";


// ✅ THE FIX (Part 1): Define a helper type for the 'link' object.
// We can infer this type directly from the query we are about to make.
type ParentWithChildren = Database['public']['Tables']['parent']['Row'] & {
  children: {
    student: {
      student_id: string;
      first_name: string;
      last_name: string;
      class: {
        name: string;
      } | null;
    } | null;
  }[];
};

export async function getAdminParentProfileById(
  preschoolId: string,
  parentId: string
): Promise<AdminParentProfileData | null> {
  const supabase = await createClient();

  const { data: rawData, error } = await supabase
    .from("parent")
    .select(`
      *,
      children:student_parent (
        student:student_id!inner (
          student_id,
          first_name,
          last_name,
          class:class_id(name) 
        )
      )
    `)
    .eq('preschool_id', preschoolId)
    .eq("parent_id", parentId)
    .single<ParentWithChildren>(); // <-- Optional but good: tell Supabase what shape to expect

  if (error || !rawData) {
    console.error(`Error fetching parent profile for id: ${parentId}`, error?.message);
    return null;
  }
  
  // ✅ THE FIX (Part 2): Use the inferred type in the .map() callback.
  // The 'link' parameter is now strongly typed by our helper type.
  const formattedChildren = (rawData.children || []).map((link) => {
    if (!link.student) return null;
    return {
      student_id: link.student.student_id,
      name: `${link.student.first_name} ${link.student.last_name}`.trim(),
      class_name: link.student.class?.name || "Unassigned", // Simplified this line
    };
  }).filter(Boolean as unknown as <T>(value: T | null) => value is T); // A robust way to filter out nulls

  const result: AdminParentProfileData = {
    ...rawData,
    children: formattedChildren,
  };

  return result;
}