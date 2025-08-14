"use server";

import { createClient } from "@/lib/supabase/server";
import type { HPCStudentShortDetails } from "@/lib/types/hpcTypes";

export async function fetchStudentDetailsForHPCPage(
  preschoolId: string,
  studentId: string
): Promise<HPCStudentShortDetails | null> {
  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from("student")
      // ✅ THIS IS THE FIX:
      // We are now explicitly selecting `class_id` from the student table.
      .select("student_id, first_name, last_name, class_id, class:class_id (name)")
      .eq("preschool_id", preschoolId)
      .eq("student_id", studentId)
      .single();

    if (error || !data) {
      console.error("Error in fetchStudentDetailsForHPCPage:", error);
      return null;
    }

    // Now, `data.class_id` will contain the correct UUID.
    return {
      student_id: data.student_id,
      name: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
      class_id: data.class_id, // This will now be the UUID
      class_name: Array.isArray(data.class)
        ? data.class[0]?.name
        : (data.class as { name?: string } | undefined)?.name,
    };
  } catch (e) {
    console.error("Unexpected error in fetchStudentDetailsForHPCPage:", e);
    return null;
  }
}