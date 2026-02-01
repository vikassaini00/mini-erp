import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { getFullAttendanceHistoryForChild } from "@/lib/actions/attendance";
import AttendanceHistoryClient from "./client";

export const metadata: Metadata = {
  title: "Attendance History",
};

export default async function ChildAttendancePage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string; childId: string }>;
}) {
  const { preschoolIdentifier, childId } = await params;

  // 1. Authorize user and get layout data in one call
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  // 2. Perform authorization checks
  if (!layoutData || layoutData.role !== "parent") {
    notFound(); // Not a parent or not in this school
  }

  // Find the specific child this page is for from the parent's list of children
  const child = layoutData.roleSpecificData.childrenInfo?.find(
    (c) => c.student_id === childId
  );

  // If the parent is trying to access a child's page that isn't theirs, deny access.
  if (!child) {
    notFound(); // Security check
  }

  // 3. Fetch the page-specific data
  const attendanceRecords = await getFullAttendanceHistoryForChild(childId);

  return (
    <div className="space-y-6">
      <Link
        href={`/${preschoolIdentifier}/parent-dashboard`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Dashboard
      </Link>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Attendance for {child.first_name} {child.last_name}
        </h1>
        <p className="text-muted-foreground">
          A complete log of your child&apos;s attendance.
        </p>
      </div>
      <AttendanceHistoryClient records={attendanceRecords} />
    </div>
  );
}
