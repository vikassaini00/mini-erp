"use server";

import { createClient } from "@/lib/supabase/server";
import type { NotificationItem } from "@/lib/actions/notifications";

// ====================================================================
// 1. TYPE DEFINITIONS
//    These are our contracts for the data shapes.
// ====================================================================

// ✅ Type for the data returned by the `get_child_dashboard_info` RPC.
type ChildInfoFromRPC = {
  student_id: string; first_name: string | null; last_name: string | null;
  date_of_birth: string | null; gender: string | null; blood_group: string | null;
  apaar_id: string | null; profile_image_url: string | null;
  class_name: string | null; class_teacher_name: string | null;
};

// The final, transformed data shape for one child.
export interface ChildDashboardInfo {
  student_id: string; first_name: string | null; last_name: string | null;
  profile_image_url: string | null; className: string | null; classTeacherName: string | null;
  apaar_id: string | null; date_of_birth: string | null; gender: string | null;
  blood_group: string | null; allergies: string[] | null; medical_conditions: string | null;
  attendance_today: {
    status: 'Present' | 'Absent' | 'Late' | 'Excused_Absent' | 'Not Marked';
    check_in_time: string | null; check_out_time: string | null;
  };
  fee_summary: { next_due_amount: number; next_due_date: string; overdue_balance: number; } | null;
  health_summary: null;
}

// The complete data object for the parent dashboard page.
export interface ParentDashboardData {
  children: ChildDashboardInfo[];
  upcoming_events: { title: string; event_date: string }[];
  notifications: NotificationItem[];
}

// Types for the other queries
type AttendanceQueryResult = {
  student_id: string; status: 'Present' | 'Absent' | 'Late' | 'Excused_Absent';
  check_in_time: string | null; check_out_time: string | null;
};
type NextDueQueryResult = {
  student_id: string; due_date: string; balance_paisa: number;
};


// ====================================================================
// 2. THE MAIN SERVER ACTION
// ====================================================================

export async function getDashboardDataForParent(
  preschoolId: string,
  childStudentIds: string[]
): Promise<ParentDashboardData | null> {
  if (!childStudentIds || childStudentIds.length === 0) {
    return { children: [], upcoming_events: [], notifications: [] };
  }

  const supabase = await createClient();
  const today = new Date().toISOString().split("T")[0];

  try {
    // ✅ Use the modern, type-safe pattern for RPC calls
    const childrenPromises = childStudentIds.map(async (id) => {
      const { data, error } = await supabase
        .rpc('get_child_dashboard_info', { p_student_id: id })
        .single();
      if (error) throw new Error(`RPC failed for student ${id}: ${error.message}`);
      // Cast the result to our defined type.
      return data as ChildInfoFromRPC;
    });

    const [
      studentsData, // This is now directly the array of student info
      attendanceRes,
      feesRes,
      eventsRes
    ] = await Promise.all([
      Promise.all(childrenPromises),
      supabase.from("attendance").select("*").in("student_id", childStudentIds).eq("attendance_date", today),
      supabase.rpc("get_next_due_for_students", { p_student_ids: childStudentIds }),
      supabase.from("event").select("title, event_date").eq("preschool_id", preschoolId).eq("status", "upcoming").gte("event_date", today).order("event_date", { ascending: true }).limit(3)
    ]);

    // Handle errors from the other queries
    if (attendanceRes.error || feesRes.error || eventsRes.error) {
      console.error("Error fetching dashboard sub-data:", {
        attendanceError: attendanceRes.error?.message,
        feesError: feesRes.error?.message,
        eventsError: eventsRes.error?.message,
      });
      return null;
    }
    
    // ✅ Cast the results to our defined types. This removes all 'any' errors.
    const attendance = (attendanceRes.data ?? []) as AttendanceQueryResult[];
    const fees = (feesRes.data ?? []) as NextDueQueryResult[];

    const attendanceMap = new Map(attendance.map((a) => [a.student_id, a]));
    const feesMap = new Map(fees.map((f) => [f.student_id, f]));

    const children: ChildDashboardInfo[] = studentsData.map((student) => {
      if (!student) return null;

      const attendanceData = attendanceMap.get(student.student_id);
      const feeData = feesMap.get(student.student_id);

      // All properties are now correctly typed and accessible.
      return {
        student_id: student.student_id,
        first_name: student.first_name,
        last_name: student.last_name,
        profile_image_url: student.profile_image_url,
        className: student.class_name || "Unassigned",
        classTeacherName: student.class_teacher_name || "N/A",
        apaar_id: student.apaar_id,
        date_of_birth: student.date_of_birth,
        gender: student.gender,
        blood_group: student.blood_group,
        allergies: null, medical_conditions: null,
        attendance_today: {
          status: attendanceData?.status ?? "Not Marked",
          check_in_time: attendanceData?.check_in_time ?? null,
          check_out_time: attendanceData?.check_out_time ?? null,
        },
        fee_summary: feeData
          ? {
              next_due_amount: feeData.balance_paisa || 0,
              next_due_date: feeData.due_date,
              overdue_balance: 0,
            }
          : null,
        health_summary: null,
      };
    }).filter(Boolean) as ChildDashboardInfo[];

    return {
      children,
      upcoming_events: eventsRes.data ?? [],
      notifications: [],
    };

  } catch (error: any) {
    console.error("Critical error in getDashboardDataForParent:", error);
    return null;
  }
}