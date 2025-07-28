"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { DailyLogItem, DailyLogFormState } from "@/lib/types/dailyLogTypes";

// Zod Schema for validation
const DailyLogFormSchema = z.object({
  log_id: z.string().uuid().optional(),
  preschool_id: z.string().uuid("Preschool ID is required."),
  class_id: z.string().uuid("Class ID must be a valid UUID.").nullable(),
  student_id: z.string().uuid("Student selection is required."),
  log_date: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "Invalid log date format.",
  }),
  log_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)").nullable(),
  activity_type: z.string().min(1, "Activity type is required.").max(100),
  description: z.string().min(1, "Description cannot be empty.").max(2000),
  mood: z.string().max(50).nullable(),
  shared_with_parents: z.boolean().default(false),
  logged_by_staff_id: z.string().uuid("Logger staff ID is required."),
});

interface FetchDailyLogsParams {
  preschoolId: string;
  classId?: string | null;
  studentId?: string | null;
  logDate?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
  offset?: number;
}

type DailyLogFromDB = {
  log_id: string;
  preschool_id: string;
  class_id: string | null;
  student_id: string;
  log_date: string;
  log_time: string | null;
  activity_type: string;
  description: string;
  mood: string | null;
  media_urls: string[] | null;
  shared_with_parents: boolean;
  logged_by_staff_id: string;
  created_at: string;
  updated_at: string;
  student: { first_name: string | null; last_name: string | null }[] | null;
  staff: { first_name: string | null; last_name: string | null }[] | null;
};

export async function getDailyLogsAction(
  {
    preschoolId,
    classId,
    studentId,
    logDate,
    dateFrom,
    dateTo,
    limit = 50,
    offset = 0
  }: FetchDailyLogsParams
): Promise<{ logs: DailyLogItem[]; totalCount: number; error?: string }> {
  const supabase = await createClient();

  try {
    const query = supabase
      .from("daily_log")
      .select(
        `
        *,
        student:student_id (first_name, last_name),
        staff:logged_by_staff_id (first_name, last_name)
      `,
        { count: "exact" }
      )
      .eq("preschool_id", preschoolId)
      .order("log_date", { ascending: false })
      .range(offset, offset + limit - 1);

    if (classId) query.eq("class_id", classId);
    if (studentId) query.eq("student_id", studentId);
    if (logDate) query.eq("log_date", logDate);
    else if (dateFrom && dateTo) query.gte("log_date", dateFrom).lte("log_date", dateTo);

    const { data, error, count } = await query;

    if (error) throw error;

    const formattedLogs: DailyLogItem[] = (data as DailyLogFromDB[]).map((log) => {
      const student = log.student?.[0];
      const staff = log.staff?.[0];

      return {
        log_id: log.log_id,
        preschool_id: log.preschool_id,
        class_id: log.class_id,
        student_id: log.student_id,
        student_name: `${student?.first_name || ""} ${student?.last_name || ""}`.trim(),
        log_date: log.log_date,
        log_time: log.log_time,
        activity_type: log.activity_type,
        description: log.description,
        mood: log.mood,
        media_urls: log.media_urls,
        shared_with_parents: log.shared_with_parents,
        logged_by_staff_id: log.logged_by_staff_id,
        staff_name: `${staff?.first_name || ""} ${staff?.last_name || ""}`.trim(),
        created_at: log.created_at,
        updated_at: log.updated_at,
      };
    });

    return { logs: formattedLogs, totalCount: count || 0 };
  } catch (error: unknown) {
    console.error("[DAILY_LOG_FETCH] Error:", error);
    if (error instanceof Error) {
      return { logs: [], totalCount: 0, error: error.message };
    }
    return { logs: [], totalCount: 0, error: "An unknown error occurred." };
  }
}

export async function saveDailyLogAction(
  _prevState: DailyLogFormState | undefined,
  formData: FormData
): Promise<DailyLogFormState> {
  const supabase = await createClient();
  const rawData = Object.fromEntries(formData.entries());

  const sharedWithParents = rawData.shared_with_parents === "on";

  const validatedFields = DailyLogFormSchema.safeParse({
    ...rawData,
    shared_with_parents: sharedWithParents,
    class_id: rawData.class_id || null,
    log_time: rawData.log_time || null,
    mood: rawData.mood || null,
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Validation errors.",
      fieldErrors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { log_id, ...dataToSubmit } = validatedFields.data;

  try {
    const query = supabase.from("daily_log");
    let response;

    if (log_id) {
      response = await query
        .update(dataToSubmit)
        .eq("log_id", log_id)
        .eq("preschool_id", dataToSubmit.preschool_id)
        .select()
        .single();
    } else {
      response = await query.insert(dataToSubmit).select().single();
    }

    const { data: savedLogData, error: operationError } = response;

    if (operationError) throw operationError;
    if (!savedLogData) throw new Error("Save operation failed, no data returned.");

    if (dataToSubmit.class_id) {
      revalidatePath(`/${dataToSubmit.preschool_id}/teacher/class/${dataToSubmit.class_id}/daily-log`);
    }

    return { success: true, message: "Log entry saved successfully." };
  } catch (error: unknown) {
    console.error("[DAILY_LOG_SAVE] Error:", error);
    if (error instanceof Error) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "An unknown server error occurred." };
  }
}

export async function deleteDailyLogAction(
  preschoolId: string,
  logId: string,
  classIdForRevalidation?: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  try {
    const { error } = await supabase.from("daily_log").delete().match({
      log_id: logId,
      preschool_id: preschoolId,
    });

    if (error) throw error;

    if (classIdForRevalidation) {
      revalidatePath(`/${preschoolId}/teacher/class/${classIdForRevalidation}/daily-log`);
    }

    return { success: true };
  } catch (error: unknown) {
    console.error("[DAILY_LOG_DELETE] Error:", error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "An unknown error occurred." };
  }
}
