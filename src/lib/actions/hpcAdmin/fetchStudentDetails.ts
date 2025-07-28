"use server";

import { createClient } from "@/lib/supabase/server";
import type { HPCStudentShortDetails } from "@/lib/types/hpcTypes"; // ✅ Use a dedicated type

export async function fetchStudentDetailsForHPCPage(
  preschoolId: string,
  studentId: string
): Promise<HPCStudentShortDetails | null> {
  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from("student")
      .select("student_id, first_name, last_name, class:class_id (name)")
      .eq("preschool_id", preschoolId)
      .eq("student_id", studentId)
      .single();

    if (error || !data) {
      console.error("Error fetching student details for HPC:", error);
      return null;
    }

    return {
      student_id: data.student_id,
      name: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
      class_name: Array.isArray(data.class)
        ? data.class[0]?.name
        : (data.class as { name?: string } | undefined)?.name,
    };
  } catch (e) {
    console.error("Unexpected error fetching student details for HPC:", e);
    return null;
  }
}
