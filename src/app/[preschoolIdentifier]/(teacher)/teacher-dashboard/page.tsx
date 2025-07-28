// src/app/[preschoolIdentifier]/(teacher)/teacher-dashboard/page.tsx

import TeacherDashboardClientPage from "./client";
import type { TeacherClassInfo } from "./client";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { getTeacherAssignedClasses } from "@/lib/actions/teacherActions";
import type { AssignedClassDetail } from "@/lib/types/teacherTypes";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

// Page metadata
export async function generateMetadata(props: { params: Promise<{ preschoolIdentifier: string }> }): Promise<Metadata> {
  const params = await props.params;
  return {
    title: `Teacher Dashboard | ${params.preschoolIdentifier}`,
  };
}

interface TeacherDashboardPageData {
  teacherName: string;
  assignedClasses: TeacherClassInfo[];
  preschoolIdentifier: string;
}

// Helper: Fetch all data for teacher dashboard
async function getDashboardData(
  preschoolIdentifier: string,
): Promise<TeacherDashboardPageData | null> {
  console.log("[DASHBOARD_DATA] Start fetching dashboard data for:", preschoolIdentifier);

  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  if (!layoutData) {
    console.warn("[DASHBOARD_DATA] No layout data found for preschool:", preschoolIdentifier);
    return null;
  }

  if (layoutData.role !== "teacher") {
    console.warn("[DASHBOARD_DATA] User role is not 'teacher'. Role:", layoutData.role);
    return null;
  }

  const {
    user: {
      roleSpecificId: teacherStaffId,
      firstName: teacherFirstName,
      lastName: teacherLastName,
    },
    preschool: { id: preschoolId },
  } = layoutData;

  const teacherName = `${teacherFirstName} ${teacherLastName}`.trim();
  console.log("[DASHBOARD_DATA] Teacher Info:", { teacherName, teacherStaffId, preschoolId });

  const rawAssignedClasses = await getTeacherAssignedClasses(teacherStaffId);
  console.log("[DASHBOARD_DATA] Raw assigned classes fetched:", rawAssignedClasses);

  if (!rawAssignedClasses || rawAssignedClasses.length === 0) {
    console.warn("[DASHBOARD_DATA] No classes assigned to this teacher.");
  }

  const assignedClasses: TeacherClassInfo[] = rawAssignedClasses.map((cls: AssignedClassDetail) => ({
    class_id: cls.class_id,
    name: cls.name,
    section: cls.section,
    student_count: cls.student_count,
    room_number: cls.room_number,
  }));

  console.log("[DASHBOARD_DATA] Mapped assigned classes:", assignedClasses);

  return {
    teacherName,
    assignedClasses,
    preschoolIdentifier,
  };
}

// Main Page Component
export default async function TeacherDashboardServerPage(
  props: {
    params: Promise<{ preschoolIdentifier: string }>;
  }
) {
  const params = await props.params;
  const { preschoolIdentifier } = params;

  console.log("[TEACHER_DASHBOARD_PAGE] Loading for preschoolIdentifier:", preschoolIdentifier);

  // Auth check via Supabase
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  console.log("[TEACHER_DASHBOARD_PAGE] Supabase user:", user);

  if (!user) {
    const callbackUrl = `/${preschoolIdentifier}/teacher-dashboard`;
    console.warn("[TEACHER_DASHBOARD_PAGE] No authenticated user. Redirecting to login.");
    redirect(`/login?role=teacher&callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  const dashboardPageData = await getDashboardData(preschoolIdentifier);

  if (!dashboardPageData) {
    console.error("[TEACHER_DASHBOARD_PAGE] No dashboard data returned. Possibly no class assigned.");
    return (
      <div className="p-6 text-center space-y-3">
        <h2 className="text-xl font-semibold text-destructive">Unable to Load Dashboard</h2>
        <p className="text-muted-foreground">We couldn&apos;t retrieve the necessary class information.</p>
        <p className="text-sm text-muted-foreground">Please ensure you are assigned to a class by your administrator.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href={`/${preschoolIdentifier}/teacher-dashboard`}>Try Again</Link>
        </Button>
      </div>
    );
  }

  console.log("[TEACHER_DASHBOARD_PAGE] Final dashboard data ready:", dashboardPageData);

  return (
    <TeacherDashboardClientPage
      preschoolIdentifier={dashboardPageData.preschoolIdentifier}
      teacherName={dashboardPageData.teacherName}
      assignedClasses={dashboardPageData.assignedClasses}
    />
  );
}
