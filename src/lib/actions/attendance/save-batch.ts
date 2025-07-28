// src/lib/actions/attendance/save-batch.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { SaveAttendanceBatchSchema, type SaveAttendanceFormState } from '@/lib/types/attendanceTypes';

export async function saveAttendanceBatchAction(
  prevState: SaveAttendanceFormState | undefined,
  formData: FormData
): Promise<SaveAttendanceFormState> {
  const supabase = await createClient();
  const rawData = {
    preschool_id: formData.get('preschool_id'),
    class_id: formData.get('class_id'),
    attendance_date: formData.get('attendance_date'),
    recorded_by_staff_id: formData.get('recorded_by_staff_id'),
    attendances: JSON.parse(formData.get('attendances_json') as string || '[]'),
  };

  const validatedFields = SaveAttendanceBatchSchema.safeParse(rawData);
  if (!validatedFields.success) {
    return {
      success: false,
      message: "Validation failed.",
      fieldErrors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const {
    preschool_id,
    class_id,
    attendance_date,
    recorded_by_staff_id,
    attendances,
  } = validatedFields.data;

  const recordsToUpsert = attendances
    .filter((att) => att.status)
    .map((att) => ({
      preschool_id,
      class_id,
      student_id: att.student_id,
      attendance_date,
      status: att.status,
      notes: att.notes || null,
      recorded_by_staff_id,
    }));

  if (recordsToUpsert.length === 0) {
    return { success: true, message: "No changes to save." };
  }

  try {
    const { error } = await supabase
      .from("attendance")
      .upsert(recordsToUpsert, {
        onConflict: "preschool_id, student_id, attendance_date",
      });

    if (error) throw error;

    revalidatePath(
      `/${preschool_id}/teacher/class/${class_id}/attendance?date=${attendance_date}`
    );

    return { success: true, message: "Attendance saved!" };
  } catch (e: unknown) {
    const message =
      e instanceof Error ? e.message : "A server error occurred.";
    return { success: false, message };
  }
}
