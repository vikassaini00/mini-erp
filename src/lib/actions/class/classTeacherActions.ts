// Path: src/lib/actions/classTeacherActions.ts

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { ActionState } from "@/lib/types/classTypes";
// A reusable state object type for our form actions


// --- Action to assign a teacher to a class ---
export async function assignTeacherToClassAction(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const supabase = await createClient();
  
  const schema = z.object({
    classId: z.string().uuid("Invalid Class ID."),
    preschoolId: z.string().uuid("Invalid Preschool ID."),
    teacherId: z.string().uuid("A teacher must be selected."),
    isPrimary: z.boolean(),
  });

  const validated = schema.safeParse({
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
  console.log(`[ACTION_ASSIGN_TEACHER] Assigning TeacherID: ${teacherId} to ClassID: ${classId}`);
  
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
  
  // Revalidate the path to refresh the data on the page
  revalidatePath(`/${preschoolId}/admin/classes/${classId}/assign-teacher`);
  
  return { success: true, message: "Teacher assigned successfully." };
}


// --- Action to remove a teacher from a class ---
export async function removeTeacherFromClassAction(
  classTeacherId: string,
  preschoolId: string, // For revalidation path
  classId: string,     // For revalidation path
): Promise<ActionState> {
  console.log(`[ACTION_REMOVE_TEACHER] Removing ClassTeacherID: ${classTeacherId}`);
  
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
  
  revalidatePath(`/${preschoolId}/admin/classes/${classId}/assign-teacher`);
  
  return { success: true, message: "Teacher unassigned." };
}