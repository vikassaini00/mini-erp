"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ClassFormData, ClassTeacher } from "@/lib/types/classTypes";

// =====================================================================
// Data Fetching for Form Dependencies
// =====================================================================

export interface AcademicYearOption {
  academic_year_id: string;
  year_name: string;
  is_current: boolean;
}

export interface TeacherOption {
  staff_id: string;
  name: string;
}

export async function getFormDataDependencies(preschoolId: string): Promise<{
  academicYears: AcademicYearOption[];
  availableTeachers: TeacherOption[];
}> {
  const [academicYears, availableTeachers] = await Promise.all([
    fetchAcademicYearsForFormAction(preschoolId),
    fetchTeachersForFormAction(preschoolId),
  ]);

  return { academicYears, availableTeachers };
}

export async function fetchAcademicYearsForFormAction(preschoolId: string): Promise<AcademicYearOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("academic_year")
    .select("academic_year_id, year_name, is_current")
    .eq("preschool_id", preschoolId)
    .order("start_date", { ascending: false });

  if (error) {
    console.error("Error fetching academic years:", error);
    return [];
  }
  return data || [];
}

export async function fetchTeachersForFormAction(preschoolId: string): Promise<TeacherOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("staff")
    .select("staff_id, first_name, last_name")
    .eq("preschool_id", preschoolId)
    .in("role", ["Teacher", "Admin"])
    .eq("is_active", true)
    .order("first_name");

  if (error) {
    console.error("Error fetching teachers:", error);
    return [];
  }

  return (data || []).map((t) => ({
    staff_id: t.staff_id,
    name: `${t.first_name} ${t.last_name}`,
  }));
}

export async function getClassEditData(preschoolId: string, classId: string): Promise<Partial<ClassFormData> | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("class")
    .select("*, class_teacher(teacher_id, is_primary_teacher)")
    .eq("preschool_id", preschoolId)
    .eq("class_id", classId)
    .single();

  if (error || !data) {
    console.error(`Error fetching class for edit (ID: ${classId}):`, error?.message);
    return null;
  }

  const homeroom_teacher_id = Array.isArray(data.class_teacher)
    ? data.class_teacher.find((t: ClassTeacher) => t.is_primary_teacher)?.teacher_id || null
    : null;

  return { ...data, homeroom_teacher_id };
}

// =====================================================================
// Validation, Types, and Actions
// =====================================================================

const ClassFormSchema = z.object({
  class_id: z.string().uuid().optional().nullable(),
  preschool_id: z.string().uuid("Preschool ID is required."),
  name: z.string().min(2, "Class name must be at least 2 characters.").max(100),
  section: z.string().max(50).optional().nullable(),
  academic_year_id: z.string().uuid("An academic year must be selected."),
  capacity: z.coerce.number().int().positive("Capacity must be a positive whole number."),
  room_number: z.string().max(50).optional().nullable(),
  description: z.string().max(1000).optional().nullable(),
  is_active: z.boolean(),
  homeroom_teacher_id: z.string().uuid().optional().nullable(),
});

// ✅ UNIFIED TYPE DEFINITION
export type ClassFormActionState = {
  success: boolean;
  message: string | null;
  errors?: {
    formErrors?: string[];
    fieldErrors?: {
      [key in keyof ClassFormData]?: string[];
    };
  } | null;
  createdClass?: {
    class_id: string;
    name: string;
  } | null;
};

async function upsertClass(formData: FormData): Promise<ClassFormActionState> {
  const rawData = Object.fromEntries(formData.entries());

  const validatedFields = ClassFormSchema.safeParse({
    ...rawData,
    is_active: rawData.is_active === "true",
    class_id: rawData.class_id || null,
    section: rawData.section || null,
    room_number: rawData.room_number || null,
    description: rawData.description || null,
    homeroom_teacher_id: rawData.homeroom_teacher_id || null,
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Validation failed. Please check the fields.",
      errors: validatedFields.error.flatten(),
    };
  }

  const supabase = await createClient();

  const { data: result, error } = await supabase.rpc("upsert_class_with_homeroom_teacher", {
    p_class_id: validatedFields.data.class_id,
    p_preschool_id: validatedFields.data.preschool_id,
    p_name: validatedFields.data.name,
    p_section: validatedFields.data.section,
    p_academic_year_id: validatedFields.data.academic_year_id,
    p_capacity: validatedFields.data.capacity,
    p_room_number: validatedFields.data.room_number,
    p_description: validatedFields.data.description,
    p_is_active: validatedFields.data.is_active,
    p_homeroom_teacher_id: validatedFields.data.homeroom_teacher_id,
  });

  if (error || !result) {
    console.error("Error upserting class via RPC:", error);
    return { success: false, message: `Database error: ${error?.message || 'Unknown error'}` };
  }

  revalidatePath(`/${validatedFields.data.preschool_id}/admin/classes`);
  const actionVerb = validatedFields.data.class_id ? "updated" : "created";

  return {
    success: true,
    message: `Class "${result.name}" ${actionVerb} successfully.`,
    createdClass: result,
  };
}

export async function createClassAction(
  prevState: ClassFormActionState,
  formData: FormData
): Promise<ClassFormActionState> {
  return upsertClass(formData);
}

export async function updateClassAction(
  prevState: ClassFormActionState,
  formData: FormData
): Promise<ClassFormActionState> {
  return upsertClass(formData);
}