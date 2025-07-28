"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { validate as uuidValidate, version as uuidVersion } from "uuid";

import type {
  AdminStudentProfileData,
  ParentForLinking,
  StudentProfileEditFormState
} from "@/lib/types/studentProfileTypes";

// --- Interfaces ---
interface SupabaseParentLink {
  relationship: string;
  parent: {
    parent_id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone_number: string;
  };
}

interface SupabaseError {
  message?: string;
  code?: string;
}

// --- UUID Helper ---
function isValidUUID(uuid: string | null | undefined): uuid is string {
  return !!uuid && uuidValidate(uuid) && uuidVersion(uuid) === 4;
}

// --- Get student's name for metadata ---
export async function getStudentNameForMetadata(params: { studentId: string }): Promise<{ first_name: string; last_name: string } | null> {
  const { studentId } = params;
  if (!isValidUUID(studentId)) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("student")
    .select("first_name, last_name")
    .eq("student_id", studentId)
    .single();

  if (error) return null;
  return data as { first_name: string; last_name: string };
}

// --- Get full admin student profile ---
export async function getAdminStudentProfileById(params: { studentId: string }): Promise<AdminStudentProfileData | null> {
  const { studentId } = params;
  if (!isValidUUID(studentId)) {
    console.error("[ACTION] Invalid UUID:", studentId);
    return null;
  }

  const supabase = await createClient();
  const { data: student, error } = await supabase
    .from("student")
    .select(`
      *,
      class:class_id (class_id, name, section),
      student_parent_link!left (
        relationship,
        parent:parent_id!inner (
          parent_id, first_name, last_name, email, phone_number
        )
      )
    `)
    .eq("student_id", studentId)
    .single();

  if (error || !student) {
    console.error("[ACTION] Error fetching student:", (error as SupabaseError)?.message);
    return null;
  }

  const parents = (student.student_parent_link || [])
    .filter((sp: SupabaseParentLink) => sp.parent)
    .map((sp: SupabaseParentLink) => ({
      parent_id: sp.parent.parent_id,
      first_name: sp.parent.first_name,
      last_name: sp.parent.last_name,
      email: sp.parent.email,
      phone_number: sp.parent.phone_number,
      relationship: sp.relationship,
    }));

  const classData = Array.isArray(student.class) ? student.class[0] : student.class;

  return {
    ...student,
    class_id: classData?.class_id || null,
    class_name: classData?.name || null,
    class_section: classData?.section || null,
    parents,
  } as AdminStudentProfileData;
}

// --- Get all parents in preschool ---
export async function getAllParentsForPreschool(preschoolId: string): Promise<ParentForLinking[]> {
  if (!isValidUUID(preschoolId)) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("parent")
    .select("parent_id, first_name, last_name, email")
    .eq("preschool_id", preschoolId)
    .order("last_name", { ascending: true });

  return error ? [] : (data as ParentForLinking[]);
}

// --- Link parent to student ---
const LinkParentActionSchema = z.object({
  student_id: z.string().uuid(),
  preschool_id: z.string().uuid(),
  parent_id: z.string().uuid({ message: "You must select a parent to link." }),
  relationship: z.string().min(2).max(50),
});

export async function linkParentToStudentAction(
  _: unknown,
  formData: FormData
): Promise<{ success: boolean; message: string }> {
  const supabase = await createClient();
  const validated = LinkParentActionSchema.safeParse(Object.fromEntries(formData));

  if (!validated.success) {
    const errorMessage = validated.error.flatten().fieldErrors.parent_id?.[0] || "Validation failed.";
    return { success: false, message: errorMessage };
  }

  const { preschool_id, student_id, parent_id, relationship } = validated.data;

  try {
    const { error } = await supabase.from("student_parent_link").insert({
      student_id,
      parent_id,
      relationship,
    });

    if ((error as SupabaseError)?.code === "23505") {
      return { success: false, message: "This parent is already linked." };
    }

    if (error) throw error;

    revalidatePath(`/${preschool_id}/admin/students/${student_id}/profile`);
    return { success: true, message: "Parent linked successfully." };
  } catch (e) {
    return { success: false, message: e instanceof Error ? e.message : "Unexpected error." };
  }
}

// --- Unlink parent from student ---
export async function unlinkParentFromStudentAction(
  preschoolId: string,
  studentId: string,
  parentId: string
): Promise<{ success: boolean; message: string }> {
  const supabase = await createClient();
  try {
    const { error } = await supabase
      .from("student_parent_link")
      .delete()
      .match({ student_id: studentId, parent_id: parentId });

    if (error) throw error;

    revalidatePath(`/${preschoolId}/admin/students/${studentId}/profile`);
    return { success: true, message: "Parent unlinked." };
  } catch (e) {
    return { success: false, message: e instanceof Error ? e.message : "Failed to unlink parent." };
  }
}

// --- Update student profile (stub) ---
export async function updateStudentProfileByAdminAction(): Promise<StudentProfileEditFormState> {
  console.log("[STUB] Updating student profile...");
  return { success: true, message: "Profile updated successfully (stubbed)." };
}

// --- Promote Student ---
export async function promoteStudentAction(
  studentId: string,
  newClassId: string,
  preschoolId: string
): Promise<{ success: boolean; message: string }> {
  const supabase = await createClient();

  if (!isValidUUID(studentId) || !isValidUUID(newClassId) || !isValidUUID(preschoolId)) {
    return { success: false, message: "Invalid ID(s) provided." };
  }

  const { error } = await supabase
    .from("student")
    .update({ class_id: newClassId })
    .eq("student_id", studentId)
    .eq("preschool_id", preschoolId);

  if (error) {
    console.error("[PROMOTE STUDENT ERROR]", error);
    return { success: false, message: "Failed to promote student." };
  }

  revalidatePath(`/${preschoolId}/admin/students/${studentId}/profile`);
  return { success: true, message: "Student promoted to new class." };
}

// --- Update Student Status ---
export async function updateStudentStatusAction(
  studentId: string,
  status: string,
  preschoolId: string
): Promise<{ success: boolean; message: string }> {
  const supabase = await createClient();

  if (!isValidUUID(studentId) || !isValidUUID(preschoolId)) {
    return { success: false, message: "Invalid ID(s) provided." };
  }

  const { error } = await supabase
    .from("student")
    .update({ status })
    .eq("student_id", studentId)
    .eq("preschool_id", preschoolId);

  if (error) {
    console.error("[UPDATE STATUS ERROR]", error);
    return { success: false, message: "Failed to update status." };
  }

  revalidatePath(`/${preschoolId}/admin/students/${studentId}/profile`);
  return { success: true, message: "Student status updated successfully." };
}

// --- Attendance History (stub) ---
export async function getStudentAttendanceHistoryAction(studentId: string): Promise<[]> {
  if (!isValidUUID(studentId)) return [];
  console.log(`[STUB] Fetching attendance history for student: ${studentId}`);
  return [];
}
