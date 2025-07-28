// src/lib/actions/classActions/get-class-details.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import type { SupabaseClassDetailsRow, SupabaseClassTeacher, ClassDetails } from "@/lib/types/classTypes";

export async function getClassDetailsById(
  preschoolId: string,
  classId: string
): Promise<ClassDetails | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("class")
    .select(
      `
      class_id, name, section, capacity, is_active, room_number, description,
      academic_year:academic_year_id ( academic_year_id, year_name ),
      class_teachers:class_teacher (
        teacher:staff!class_teacher_teacher_id_fkey ( staff_id, first_name, last_name )
      ),
      student(count)
    `
    )
    .eq("preschool_id", preschoolId)
    .eq("class_id", classId)
    .single();

  if (error || !data) {
    console.error("Error fetching class details:", error);
    return null;
  }

  const typedData = data as (SupabaseClassDetailsRow & { student: { count: number }[] });

  const teacherNames = (typedData.class_teachers || []).flatMap((ct: SupabaseClassTeacher) => {
    if (Array.isArray(ct.teacher)) {
      return ct.teacher.map((t) => `${t.first_name} ${t.last_name}`.trim());
    } else if (ct.teacher) {
      return [`${ct.teacher.first_name} ${ct.teacher.last_name}`.trim()];
    }
    return [];
  });

  const academicYear = Array.isArray(typedData.academic_year)
    ? typedData.academic_year[0]
    : typedData.academic_year;

  return {
    class_id: typedData.class_id,
    name: typedData.name,
    section: typedData.section,
    capacity: typedData.capacity,
    is_active: typedData.is_active,
    room_number: typedData.room_number,
    description: typedData.description,
    academic_year_id: academicYear?.academic_year_id || "",
    academic_year_name: academicYear?.year_name || "",
    teacher_names: teacherNames.length ? teacherNames : undefined,
    student_count: typedData.student[0]?.count ?? 0, // Corrected here
  };
}
