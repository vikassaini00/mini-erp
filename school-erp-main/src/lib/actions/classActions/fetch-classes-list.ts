"use server";

import { createClient } from "@/lib/supabase/component";
import type {
  SupabaseClassRow,
  SupabaseClassTeacher,
  ClassListItem
} from "@/lib/types/classTypes";

interface FetchClassesListParams {
  preschoolId: string;
  query?: string;
  academicYearId?: string;
  page?: number;
  limit?: number;
}

export async function fetchClassesListAction({
  preschoolId,
  query: searchTerm,
  academicYearId,
  page = 1,
  limit = 15,
}: FetchClassesListParams): Promise<{
  classes: ClassListItem[];
  totalCount: number;
  error?: string;
}> {
  const supabase = await createClient();
  console.log(`[CLASS_SETUP_ACTION] Fetching classes for preschool UUID: ${preschoolId}`, {
    searchTerm,
    academicYearId,
    page,
    limit,
  });

  try {
    let queryBuilder = supabase
      .from("class")
      .select(
        `
        class_id,
        name,
        section,
        capacity,
        is_active,
        room_number,
        description,
        academic_year:academic_year_id ( academic_year_id, year_name ),
        students:student ( count ),
        class_teachers:class_teacher (
          teacher:staff!class_teacher_teacher_id_fkey ( staff_id, first_name, last_name )
        )
      `,
        { count: "exact" }
      )
      .eq("preschool_id", preschoolId);

    if (academicYearId && academicYearId !== "all") {
      queryBuilder = queryBuilder.eq("academic_year_id", academicYearId);
    }

    if (searchTerm?.trim()) {
      const like = `%${searchTerm.trim()}%`;
      queryBuilder = queryBuilder.or(
        `name.ilike.${like},section.ilike.${like},room_number.ilike.${like}`
      );
    }

    queryBuilder = queryBuilder
      .order("name", { ascending: true })
      .order("section", { ascending: true, nullsFirst: true })
      .range((page - 1) * limit, page * limit - 1);

    const { data, error, count } = await queryBuilder;

    if (error || !data) {
      console.error("[CLASS_SETUP_ACTION] Supabase error:", error);
      return { classes: [], totalCount: 0, error: error?.message };
    }

    const formatted: ClassListItem[] = (data as unknown as SupabaseClassRow[]).map((cls) => {
      const teacherNames = (cls.class_teachers || []).flatMap((ct: SupabaseClassTeacher) => {
        if (Array.isArray(ct.teacher)) {
          return ct.teacher.map((t) => `${t.first_name} ${t.last_name}`.trim());
        } else if (ct.teacher) {
          return [`${ct.teacher.first_name} ${ct.teacher.last_name}`.trim()];
        }
        return [];
      });

      const academicYear = Array.isArray(cls.academic_year)
        ? cls.academic_year[0]
        : cls.academic_year;

      return {
        class_id: cls.class_id,
        name: cls.name,
        section: cls.section,
        capacity: cls.capacity,
        student_count: cls.students?.[0]?.count || 0,
        teacher_names: teacherNames.length ? teacherNames : undefined,
        academic_year_name: academicYear?.year_name || "N/A",
        status: cls.is_active ? "Active" : "Inactive",
        room_number: cls.room_number,
        description: cls.description,
      };
    });

    return {
      classes: formatted,
      totalCount: count || 0,
    };
  } catch (e) {
    const err = e as Error;
    console.error("[CLASS_SETUP_ACTION] Unexpected error:", err);
    return {
      classes: [],
      totalCount: 0,
      error: err.message || "Unexpected error occurred.",
    };
  }
}
