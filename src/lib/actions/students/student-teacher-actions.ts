// src/lib/actions/students/student-teacher-actions.ts

import { createClient } from "@/lib/supabase/server";
import type { StudentProfileData, GuardianProfile } from "@/lib/types/studentTypes";
import { getTeacherAssignedClasses } from "../teacherActions";

// Explicit type for guardian fetch result


export async function getStudentProfileForTeacher(
  studentId: string,
  teacherStaffId: string,
  preschoolId: string
): Promise<StudentProfileData | null> {
  const supabase = await createClient();

  // ⛳ Updated SELECT to include class_id directly (for easier usage)
  const { data: student, error } = await supabase
    .from("student")
    .select("*, class:class_id (class_id, name)")
    .eq("student_id", studentId)
    .eq("preschool_id", preschoolId)
    .single();

  if (error || !student) {
    console.error(`[getStudentProfile] Student not found: ${studentId}`, error);
    return null;
  }

  // ✅ Authorization check using actual class_id
  const assigned = await getTeacherAssignedClasses(teacherStaffId);
  const isAuthorized = assigned.some(cls => cls.class_id === student.class_id);

  if (!isAuthorized) {
    console.warn(`[AUTH_FAIL] Teacher ${teacherStaffId} unauthorized access to ${studentId}`);
    return null;
  }

  const [guardianRes, logRes, noteRes] = await Promise.all([
    supabase
      .from("student_parent")
      .select("relationship_type, is_primary_contact, parent:parent_id!inner(*)")
      .eq("student_id", studentId),

    supabase
      .from("daily_log")
      .select("activity_type, description, log_date")
      .eq("student_id", studentId)
      .order("log_date", { ascending: false })
      .order("log_time", { ascending: false })
      .limit(1)
      .single(),

    supabase
      .from("teacher_student_notes")
      .select("notes")
      .eq("student_id", studentId)
      .eq("teacher_id", teacherStaffId)
      .limit(1)
      .single()
  ]);

  return {
    student: {
      student_id: student.student_id,
      classId: student.class?.class_id || student.class_id, // ✅ Ensure `classId` is present
      first_name: student.first_name,
      last_name: student.last_name,
      date_of_birth: student.date_of_birth,
      gender: student.gender,
      status: student.status,
      profile_image_url: student.profile_image_url,
      allergies: student.allergies,
      medical_conditions: student.medical_conditions,
      blood_group: student.blood_group,
      emergency_contact_name: student.emergency_contact_name,
      emergency_contact_phone: student.emergency_contact_phone,
    },
    className: student.class?.name ?? null,
    guardians: (guardianRes.data || [])
      .map((g): GuardianProfile | null => {
        const parentObject = Array.isArray(g.parent) ? g.parent[0] : g.parent;
        if (!g.parent) return null;
        return {
          parent_id: parentObject.parent_id,
          first_name: parentObject.first_name,
          last_name: parentObject.last_name,
          email: parentObject.email,
          phone_number: parentObject.phone_number,
          profile_image_url: parentObject.profile_image_url,
          relationship_type: g.relationship_type,
          is_primary_contact: g.is_primary_contact,
        };
      })
      .filter((g): g is GuardianProfile => g !== null),
    latestLog: logRes.data ?? null,
    teacherNote: noteRes.data?.notes ?? null,
  };
}
