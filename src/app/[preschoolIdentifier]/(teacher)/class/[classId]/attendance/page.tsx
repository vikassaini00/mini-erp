import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";

import { createClient } from '@/lib/supabase/server';
import { getStudentsByClassId } from "@/lib/actions/studentActions";
import { getClassDetailsById } from "@/lib/actions/classActions";
import { getStudentMonthlyAttendanceAction } from "@/lib/actions/attendance";
import { getTeacherLayoutData } from "@/lib/actions/teacherActions";

import AttendanceClientPage from "./client";
import type { StudentForAttendance } from "@/lib/types/attendanceTypes";

interface ClassAttendancePageProps {
  params: Promise<{
    preschoolIdentifier: string;
    classId: string;
  }>;
  searchParams: Promise<{
    date?: string;
  }>;
}

export async function generateMetadata(props: ClassAttendancePageProps): Promise<Metadata> {
  const params = await props.params;
  const classDetails = await getClassDetailsById(params.preschoolIdentifier, params.classId);
  return {
    title: classDetails ? `Attendance - ${classDetails.name}` : "Class Attendance",
  };
}

export default async function ClassAttendanceServerPage(props: ClassAttendancePageProps) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const { preschoolIdentifier, classId } = params;
  const attendanceDateRaw = searchParams.date || new Date().toISOString().split("T")[0];

  const attendanceDate = new Date(attendanceDateRaw);
  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(attendanceDate);

  const month = attendanceDate.getMonth() + 1;
  const year = attendanceDate.getFullYear();

  // --- AUTH ---
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?role=teacher`);
  }

  const layoutData = await getTeacherLayoutData(preschoolIdentifier, user.id);

  if (!layoutData || !layoutData.staffId) {
    console.error("[ATTENDANCE_PAGE] Teacher layout data missing for user:", user.id);
    notFound();
  }

  const currentStaffId = layoutData.staffId;
  const actualPreschoolUUID = layoutData.preschoolId;

  const classDetails = await getClassDetailsById(actualPreschoolUUID, classId);
  if (!classDetails) {
    console.warn(`[ATTENDANCE_PAGE] Class ${classId} not found`);
    notFound();
  }

  const students = await getStudentsByClassId(actualPreschoolUUID, classId);

  const studentsWithAttendance: StudentForAttendance[] = await Promise.all(
    students.map(async (student) => {
      const monthlyAttendance = await getStudentMonthlyAttendanceAction(student.student_id, month, year);
      const today = monthlyAttendance.find((a) => a.attendance_date === attendanceDateRaw);

      return {
        student_id: student.student_id,
        first_name: student.first_name,
        last_name: student.last_name,
        profile_image_url: student.profile_image_url,
        current_attendance_status: today?.status || null,
        current_attendance_notes: null,
        attendance_id: null,
      };
    })
  );

  return (
    <div className="space-y-6">
      <Link
        href={`/${preschoolIdentifier}/class/${classId}/overview`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-2"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Class Overview ({classDetails.name})
      </Link>

      <div className="pb-4 border-b dark:border-neutral-700">
        <h1 className="text-3xl font-bold tracking-tight">Daily Attendance</h1>
        <p className="text-muted-foreground">
          Class: {classDetails.name} {classDetails.section && `(${classDetails.section})`}
        </p>
        <p className="text-muted-foreground">Date: {formattedDate}</p>
      </div>

      <AttendanceClientPage
        preschoolId={actualPreschoolUUID}
        classId={classId}
        currentStaffId={currentStaffId}
        initialAttendanceDate={attendanceDateRaw}
        initialStudentsWithAttendance={studentsWithAttendance}
        formattedDate={formattedDate}
      />
    </div>
  );
}
