"use server";

import { createClient } from "@/lib/supabase/server";
import type {
  TeacherLayoutData,
  StaffRecord,
} from "@/lib/types/teacherTypes";

type ClassDetails = {
  class_id: string;
  name: string;
  section: string | null;
  room_number: string | null;
  students?: { count: number }[];
};

/**
 * Fetch layout data for a logged-in teacher or admin.
 */
export async function getTeacherLayoutData(
  // This identifier MUST be the UUID of the preschool.
  preschoolIdentifier: string,
  loggedInTeacherAuthUserId: string
): Promise<TeacherLayoutData | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("staff")
    .select(`
      staff_id,
      first_name,
      last_name,
      role,
      profile_image_url,
      preschool:preschool_id (
        name
      )
    `)
    // Use the correct column for the user's authentication ID.
    .eq("auth_user_id", loggedInTeacherAuthUserId) 
    // FIX: Filter on the 'preschool_id' column that exists directly on the 'staff' table.
    // This resolves the "column preschool_1.id does not exist" database error.
    .eq("preschool_id", preschoolIdentifier)
    .single();

  if (error || !data) {
    console.error(
      `[TEACHER_LAYOUT_ACTION] Failed to fetch staff for user ${loggedInTeacherAuthUserId} in preschool ${preschoolIdentifier}:`,
      error // Log the actual error from Supabase
    );
    return null;
  }

  // This part correctly transforms the 'preschool' array into a single object
  const staffData: StaffRecord = {
    staff_id: data.staff_id,
    first_name: data.first_name,
    last_name: data.last_name,
    role: data.role,
    profile_image_url: data.profile_image_url,
    preschool: data.preschool?.[0] || { name: 'N/A' },
  };

  const allowedRoles = ["teacher", "admin", "principal"];
  if (!allowedRoles.includes(staffData.role.toLowerCase())) {
    console.warn(
      `[TEACH-LAYOUT_ACTION] Access Denied: User ${loggedInTeacherAuthUserId} has role '${staffData.role}', which is not allowed.`
    );
    return null;
  }

  return {
    staffId: staffData.staff_id,
    teacherFirstName: staffData.first_name,
    teacherLastName: staffData.last_name,
    preschoolId: preschoolIdentifier,
    preschoolName: staffData.preschool?.name || "My School",
    profileImageUrl: staffData.profile_image_url,
  };
}


/**
 * Fetch classes assigned to a teacher.
 * (This function from your file seems correct, including it for completeness).
 */
export async function getTeacherAssignedClasses(
  teacherStaffId: string
): Promise<{
  class_id: string;
  name: string;
  section: string | null;
  room_number: string | null;
  student_count: number;
}[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("class_teacher_assignments")
    .select(`
      class_id,
      class:class_id (
        class_id,
        name,
        section,
        room_number,
        students:student(count)
      )
    `)
    .eq("staff_id", teacherStaffId);

  if (error) {
    console.error(`[STEP 1] Failed to fetch assignments for staff ${teacherStaffId}:`, error);
    return [];
  }

  if (!data || data.length === 0) {
    console.warn(`[STEP 1] No class assignments found for staff ${teacherStaffId}`);
    return [];
  }

  return data.map((item) => {
    // FIX: Use a two-step cast to override TypeScript's incorrect inference.
    // This tells the compiler to trust our knowledge that 'item.class' is an object, not an array.
    const cls = item.class as unknown as ClassDetails;

    return {
      // Now that 'cls' is correctly typed as an object, we can access its properties.
      class_id: cls?.class_id ?? item.class_id,
      name: cls?.name ?? "Unnamed Class",
      section: cls?.section ?? null,
      room_number: cls?.room_number ?? null,
      // The 'students' property IS an array, so we still use [0] here.
      student_count: cls?.students?.[0]?.count ?? 0,
    };
  });
}