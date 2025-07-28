//src/lib/actions/dashboardActions.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import type { NotificationItem } from "@/lib/actions/notifications";

export interface ParentDashboardData {
  children: ChildDashboardInfo[];
  upcoming_events: { title: string; event_date: string }[];
  notifications: NotificationItem[];
}

// --- Query Result Types ---
type AttendanceQueryResult = {
  student_id: string;
  status: 'Present' | 'Absent' | 'Late' | 'Excused_Absent';
  check_in_time: string | null;
  check_out_time: string | null;
};

type NextDueQueryResult = {
  student_id: string;
  due_date: string;
  balance_paisa: string; // This is a string from the RPC, needs parsing
};

type StudentQueryResult = {
  student_id: string;
  first_name: string;
  last_name: string;
  profile_image_url: string | null;
  date_of_birth: string | null;
  gender: string | null;
  blood_group: string | null;
  apaar_id: string | null;
  allergies: string[] | null;
  medical_conditions: string | null;
  class: {
    name: string;
    teachers: {
      staff: {
        first_name: string;
        last_name: string;
      }[]; // Supabase may return this as an array
    }[];
  }[] | null;
};

// --- Final Structured Output Per Child ---
export interface ChildDashboardInfo {
  student_id: string;
  first_name: string;
  last_name: string;
  profile_image_url: string | null;
  className: string | null;
  classTeacherName: string | null;
  apaar_id: string | null;
  date_of_birth: string | null;
  gender: string | null;
  blood_group: string | null;
  allergies: string[] | null;
  medical_conditions: string | null;
  attendance_today: {
    status: 'Present' | 'Absent' | 'Late' | 'Excused_Absent' | 'Not Marked';
    check_in_time: string | null;
    check_out_time: string | null;
  };
  fee_summary: {
    next_due_amount: number;
    next_due_date: string;
    overdue_balance: number;
  } | null;
  health_summary: null;
}

// --- Main Server Action ---
export async function getDashboardDataForParent(
  preschoolId: string,
  childStudentIds: string[]
): Promise<ParentDashboardData | null> {
  if (!childStudentIds || childStudentIds.length === 0) {
    return { children: [], upcoming_events: [], notifications: [] };
  }

  const supabase = await createClient();
  const today = new Date().toISOString().split("T")[0];

  const [
    studentsRes,
    attendanceRes,
    feesRes,
    eventsRes
  ] = await Promise.all([
    supabase
      .from("student")
      .select(`
        student_id, first_name, last_name, profile_image_url, date_of_birth,
        gender, blood_group, apaar_id, allergies, medical_conditions,
        class:class_id(name, teachers:class_teacher(staff:teacher_id(first_name, last_name)))
      `)
      .in("student_id", childStudentIds),
    supabase
      .from("attendance")
      .select("student_id, status, check_in_time, check_out_time")
      .in("student_id", childStudentIds)
      .eq("attendance_date", today),
    supabase.rpc("get_next_due_for_students", {
      p_student_ids: childStudentIds
    }),
    supabase
      .from("event")
      .select("title, event_date")
      .eq("preschool_id", preschoolId)
      .eq("status", "upcoming")
      .gte("event_date", today)
      .order("event_date", { ascending: true })
      .limit(3)
  ]);

  if (studentsRes.error || attendanceRes.error || feesRes.error || eventsRes.error) {
    console.error("Error fetching parent dashboard data:", {
      studentsError: studentsRes.error?.message,
      attendanceError: attendanceRes.error?.message,
      feesError: feesRes.error?.message,
      eventsError: eventsRes.error?.message,
    });
    return null;
  }

  const students = (studentsRes.data ?? []) as StudentQueryResult[];
  const attendance = (attendanceRes.data ?? []) as AttendanceQueryResult[];
  const fees = (feesRes.data ?? []) as NextDueQueryResult[];

  const attendanceMap = new Map(attendance.map((a) => [a.student_id, a]));
  const feesMap = new Map(fees.map((f) => [f.student_id, f]));

  const children: ChildDashboardInfo[] = students.map((student) => {
    const classData = student.class?.[0] ?? null;
    const teacher = classData?.teachers?.[0] ?? null;
    const staff = teacher?.staff?.[0] ?? null;

    const classTeacherName = staff
      ? `${staff.first_name} ${staff.last_name}`.trim()
      : "N/A";

    const attendanceData = attendanceMap.get(student.student_id);
    const feeData = feesMap.get(student.student_id);

    return {
      student_id: student.student_id,
      first_name: student.first_name,
      last_name: student.last_name,
      profile_image_url: student.profile_image_url,
      className: classData?.name ?? "Unassigned",
      classTeacherName,
      apaar_id: student.apaar_id,
      date_of_birth: student.date_of_birth,
      gender: student.gender,
      blood_group: student.blood_group,
      allergies: student.allergies,
      medical_conditions: student.medical_conditions,
      attendance_today: {
        status: attendanceData?.status ?? "Not Marked",
        check_in_time: attendanceData?.check_in_time ?? null,
        check_out_time: attendanceData?.check_out_time ?? null,
      },
      fee_summary: feeData
        ? {
            next_due_amount: parseInt(String(feeData.balance_paisa), 10) || 0,
            next_due_date: feeData.due_date,
            overdue_balance: 0, // ← You can enhance this with overdue logic
          }
        : null,
      health_summary: null, // ← You can inject real health data here later
    };
  });

  return {
    children,
    upcoming_events: eventsRes.data ?? [],
    notifications: [], // ← Placeholder: can integrate notifications logic
  };
}
