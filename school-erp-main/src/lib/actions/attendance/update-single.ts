// src/lib/actions/attendance/update-single.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  UpdateAttendanceSchema,
  type UpdateAttendanceFormState,
  type StudentAttendanceRecordForAdmin,
  type AttendanceStatus,
} from '@/lib/types/attendanceTypes';

export async function adminUpdateStudentAttendanceAction(
  prevState: UpdateAttendanceFormState | undefined,
  formData: FormData
): Promise<UpdateAttendanceFormState> {
  const supabase = await createClient();
  const rawData = Object.fromEntries(formData.entries());

  const statusValue = rawData.status === "" ? null : rawData.status;

  const validatedFields = UpdateAttendanceSchema.safeParse({
    ...rawData,
    status: statusValue,
    notes: rawData.notes || null,
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Validation Error.",
      fieldErrors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const {
    preschool_id,
    class_id,
    student_id,
    attendance_date,
    status,
    notes,
    recorded_by_staff_id,
    attendance_id,
  } = validatedFields.data;

  if (status === null || status === '') {
    if (attendance_id) {
      const { error } = await supabase
        .from('attendance')
        .delete()
        .match({ attendance_id, preschool_id });

      if (error) {
        return { success: false, message: error.message };
      }

      revalidatePath(`/${preschool_id}/admin/attendance?date=${attendance_date}&classId=${class_id}`);
      return { success: true, message: "Attendance cleared." };
    }

    return { success: true, message: "No status to clear." };
  }

  const dataToUpsert = {
    preschool_id,
    class_id,
    student_id,
    attendance_date,
    status,
    notes,
    recorded_by_staff_id,
  };

  try {
    const { data: savedRecord, error } = await supabase
      .from('attendance')
      .upsert(dataToUpsert, { onConflict: 'preschool_id, student_id, attendance_date' })
      .select(`*, student:student_id (first_name, last_name, profile_image_url)`)
      .single();

    if (error || !savedRecord) {
      return {
        success: false,
        message: error?.message || "Failed to save attendance.",
      };
    }

    revalidatePath(`/${preschool_id}/admin/attendance?date=${attendance_date}&classId=${class_id}`);

    const formattedRecord: StudentAttendanceRecordForAdmin = {
      student_id: savedRecord.student_id,
      student_name: `${savedRecord.student.first_name || ''} ${savedRecord.student.last_name || ''}`.trim(),
      profile_image_url: savedRecord.student.profile_image_url,
      status: savedRecord.status as AttendanceStatus,
      notes: savedRecord.notes,
      check_in_time: savedRecord.check_in_time,
      check_out_time: savedRecord.check_out_time,
      attendance_id: savedRecord.attendance_id,
    };

    return {
      success: true,
      message: "Attendance updated.",
      updatedRecord: formattedRecord,
    };
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "An unexpected error occurred.";
    return { success: false, message };
  }
}