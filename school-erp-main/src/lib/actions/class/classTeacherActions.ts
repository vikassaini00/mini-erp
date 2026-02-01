"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server"; // Best practice
import { z } from "zod";
import { ActionState } from "@/lib/types/classTypes"; // Assuming this is { success: boolean; message: string; }

// =====================================================================
// ZOD SCHEMAS - Centralized for consistency
// =====================================================================

const assignTeacherSchema = z.object({
  classId: z.string().uuid("Invalid Class ID."),
  preschoolId: z.string().uuid("Invalid Preschool ID."),
  teacherId: z.string().uuid("A teacher must be selected."),
  isPrimary: z.boolean(),
});

const updateAssignmentsSchema = z.array(z.object({
  teacher_id: z.string().uuid(),
  is_primary_teacher: z.boolean(),
}));


// =====================================================================
// SERVER ACTIONS
// =====================================================================

/**
 * Assigns a SINGLE teacher to a class.
 * Used by a simple form where each assignment is a separate action.
 */
export async function assignTeacherToClassAction(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const supabase = await createClient();
  
  const validated = assignTeacherSchema.safeParse({
    classId: formData.get('classId'),
    preschoolId: formData.get('preschoolId'),
    teacherId: formData.get('teacherId'),
    isPrimary: formData.get('isPrimary') === 'on',
  });

  if (!validated.success) {
    const errorMessage = validated.error.issues.map(i => i.message).join(', ');
    return { success: false, message: `Invalid data: ${errorMessage}` };
  }
  
  const { classId, preschoolId, teacherId, isPrimary } = validated.data;
  
  // If setting a new primary teacher, first ensure no other teacher is primary for this class.
  if (isPrimary) {
      const { error: updateError } = await supabase
          .from('class_teacher')
          .update({ is_primary_teacher: false })
          .eq('class_id', classId)
          .eq('is_primary_teacher', true);

      if (updateError) {
          console.error(`[ACTION_ASSIGN_TEACHER] Error unsetting existing primary teacher:`, updateError);
          return { success: false, message: `Database error: ${updateError.message}` };
      }
  }

  const { error } = await supabase
    .from('class_teacher')
    .insert({
      class_id: classId,
      preschool_id: preschoolId,
      teacher_id: teacherId,
      is_primary_teacher: isPrimary,
    });

  if (error) {
    console.error(`[ACTION_ASSIGN_TEACHER] Error assigning teacher:`, error);
    return { success: false, message: `Database error: ${error.message}` };
  }
  
  revalidatePath(`/${preschoolId}/classes/${classId}/assign-teacher`);
  return { success: true, message: "Teacher assigned successfully." };
}


/**
 * Removes a SINGLE teacher assignment from a class.
 */
export async function removeTeacherFromClassAction(
  classTeacherId: string,
  preschoolId: string,
  classId: string
): Promise<ActionState> {
  if (!classTeacherId) {
    return { success: false, message: "Missing required ID for removal." };
  }
  
  const supabase = await createClient();
  
  const { error } = await supabase
    .from('class_teacher')
    .delete()
    .eq('class_teacher_id', classTeacherId);

  if (error) {
    console.error(`[ACTION_REMOVE_TEACHER] Error removing teacher:`, error);
    return { success: false, message: `Database error: ${error.message}` };
  }
  
  revalidatePath(`/${preschoolId}/classes/${classId}/assign-teacher`);
  return { success: true, message: "Teacher unassigned." };
}


/**
 * ✅ NEW, MORE POWERFUL ACTION ✅
 * Updates ALL teacher assignments for a class at once.
 * Deletes all existing assignments and inserts the new list.
 * Ideal for a client component that manages the list in its own state.
 */
export async function updateClassTeachersAction(
  preschoolId: string,
  classId: string,
  payload: unknown
): Promise<ActionState> {
  const supabase = await createClient();

  const validation = updateAssignmentsSchema.safeParse(payload);
  if (!validation.success) {
    console.error("Validation failed:", validation.error.flatten().fieldErrors);
    return { success: false, message: "Invalid data format." };
  }

  try {
    // Delete all existing assignments for this class first.
    const { error: deleteError } = await supabase
      .from('class_teacher')
      .delete()
      .eq('class_id', classId);

    if (deleteError) {
      throw new Error(`Failed to clear existing assignments: ${deleteError.message}`);
    }

    // If there are new teachers to assign, insert them.
    if (validation.data.length > 0) {
      const newAssignments = validation.data.map(teacher => ({
        preschool_id: preschoolId,
        class_id: classId,
        teacher_id: teacher.teacher_id, // `teacher_id` in DB is the `staff_id`
        is_primary_teacher: teacher.is_primary_teacher,
      }));

      const { error: insertError } = await supabase
        .from('class_teacher')
        .insert(newAssignments);

      if (insertError) {
        throw new Error(`Failed to save new assignments: ${insertError.message}`);
      }
    }

    revalidatePath(`/${preschoolId}/classes/${classId}/assign-teacher`);
    return { success: true, message: "Teacher assignments updated successfully." };

  } catch (error: any) {
    console.error("Error in updateClassTeachersAction:", error);
    return { success: false, message: error.message || "An unexpected database error occurred." };
  }
}