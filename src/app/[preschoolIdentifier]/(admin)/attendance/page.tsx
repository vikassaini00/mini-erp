import AttendanceManagementClient from "./client";
import type { StudentAttendanceRecordForAdmin } from "@/lib/types/attendanceTypes";
import {
  fetchAllActiveClassesForPreschool,
  getStudentsWithAttendanceForAdminAction,
} from "@/lib/actions/attendance";
import { getPreschoolDetailsByIdentifier } from "@/lib/actions/adminDashboardActions";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata(props: { params: Promise<{ preschoolIdentifier: string }> }): Promise<Metadata> {
  const params = await props.params;
  const preschool = await getPreschoolDetailsByIdentifier(params.preschoolIdentifier);
  return {
    title: preschool ? `Attendance Management - ${preschool.name}` : "Attendance Management",
  };
}

interface AttendanceAdminPageProps {
  params: Promise<{ preschoolIdentifier: string }>;
  searchParams: Promise<{
    classId?: string;
    date?: string;
  }>;
}

export default async function AttendanceManagementServerPage(props: AttendanceAdminPageProps) {
  const params = await props.params; // ✅ FIXED: Awaited `props.params`
  const searchParams = await props.searchParams;

  const { preschoolIdentifier } = params;
  const { classId: selectedClassId, date: selectedDateParam } = searchParams;

  const preschool = await getPreschoolDetailsByIdentifier(preschoolIdentifier);
  if (!preschool) {
    console.warn(`[ADMIN_ATTENDANCE_PAGE] Preschool not found for identifier: ${preschoolIdentifier}`);
    notFound();
  }

  const actualPreschoolUUID = preschool.id;
  const initialClasses = await fetchAllActiveClassesForPreschool(actualPreschoolUUID);

  let attendanceDataForSelection: StudentAttendanceRecordForAdmin[] = [];
  const currentDate = selectedDateParam || new Date().toISOString().split("T")[0];

  if (selectedClassId) {
    console.log(`[ADMIN_ATTENDANCE_PAGE] Fetching attendance for Class: ${selectedClassId}, Date: ${currentDate}`);
    attendanceDataForSelection = await getStudentsWithAttendanceForAdminAction(
      actualPreschoolUUID,
      selectedClassId,
      currentDate
    );
  }

  const adminStaffId = "ADMIN_STAFF_ID_PLACEHOLDER"; // TODO: Replace with actual staff/session logic

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b dark:border-neutral-700">
        <h1 className="text-3xl font-bold tracking-tight">Attendance Management</h1>
        <p className="text-muted-foreground">
          View and manage student attendance for classes at {preschool.name}.
        </p>
      </div>
      <AttendanceManagementClient
        preschoolId={actualPreschoolUUID}
        adminStaffId={adminStaffId}
        initialClasses={initialClasses}
        initialSelectedClassId={selectedClassId}
        initialSelectedDate={currentDate}
        initialAttendanceData={attendanceDataForSelection}
      />
    </div>
  );
}
