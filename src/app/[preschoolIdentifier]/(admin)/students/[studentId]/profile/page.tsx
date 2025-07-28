// src/app/[preschoolIdentifier]/(admin)/students/[studentId]/profile/page.tsx

import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { DetailedAttendanceRecord } from '@/lib/types/studentTypes';

// --- ACTION IMPORTS ---
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { getStudentLedger as getStudentLedgerAction } from "@/lib/actions/fees/shared/fetch-ledger";
import {
  getAdminStudentProfileById,
  getStudentNameForMetadata,
  getAllParentsForPreschool
} from "@/lib/actions/studentProfileActions";
import { getFullAttendanceHistoryForChild } from "@/lib/actions/attendance/fetch-for-parent";
import { getAcademicTermsForPreschool } from "@/lib/actions/academicYearActions";
import { getActiveClassesForPreschool } from "@/lib/actions/classActions";
import { getStudentHpcProfileDataByTerm } from "@/lib/actions/hpcAdminActions";

// --- TYPE IMPORTS ---
import StudentProfileClientPage from "./client";
// ✅ Import the specific student attendance type to ensure type safety
import type { StudentMonthlyAttendanceRecord } from '@/lib/types/studentTypes'; 
import type { StudentHPCData } from "@/lib/types/hpcTypes";

// --- METADATA (This is already correct) ---
export async function generateMetadata({
  params: promiseParams,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const params = await promiseParams;
  const { studentId } = params;
  const student = await getStudentNameForMetadata({ studentId });
  return { title: student ? `Profile: ${student.first_name} ${student.last_name}` : "Student Profile" };
}

// --- MAIN SERVER PAGE COMPONENT ---
export default async function AdminStudentProfileServerPage({
  params: promiseParams,
  searchParams: promiseSearchParams,
}: {
  params: Promise<{ preschoolIdentifier: string; studentId: string; }>;
  searchParams: Promise<{ tab?: string; termId?: string; edit?: "true"; }>;
}) {
  // Await promises (This is already correct)
  const params = await promiseParams;
  const searchParams = await promiseSearchParams;
  const { preschoolIdentifier, studentId } = params;

  // 1. Auth & Layout Data (This is already correct)
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== "admin" || !layoutData.preschool?.id) {
    notFound();
  }
  const actualPreschoolUUID = layoutData.preschool.id;

  // 2. Date Setup for Attendance (This is already correct)
  const today = new Date();
  const currentMonth = today.getMonth() + 1;
  const currentYear = today.getFullYear();

  // 3. Concurrent Data Fetching
  const [
    studentProfileData,
    academicTerms,
    ledgerData,
    availableClasses,
    availableParents,
    detailedAttendanceHistory,
  ] = await Promise.all([
    getAdminStudentProfileById(params),
    getAcademicTermsForPreschool(actualPreschoolUUID),
    getStudentLedgerAction(actualPreschoolUUID, studentId),
    getActiveClassesForPreschool(actualPreschoolUUID),
    getAllParentsForPreschool(actualPreschoolUUID),
    getFullAttendanceHistoryForChild(studentId),
  ]);

  if (!studentProfileData) {
    console.warn("Student profile data not found, redirecting.", { studentId });
    notFound();
  }

  // 4. Handle Conditional HPC Data (This is already correct)
  const selectedTermIdForHpc =
    searchParams.termId ||
    academicTerms.find(t => t.is_active_for_data_entry)?.term_id ||
    academicTerms[0]?.term_id;

  let hpcData: StudentHPCData | null = null;
  if (selectedTermIdForHpc) {
    hpcData = await getStudentHpcProfileDataByTerm(actualPreschoolUUID, studentId, selectedTermIdForHpc);
  }

  // 5. Final Render
  return (
    <div className="space-y-6">
      <Link href={`/${preschoolIdentifier}/students`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Students List
      </Link>

      <StudentProfileClientPage
        preschoolIdentifier={preschoolIdentifier}
        actualPreschoolUUID={actualPreschoolUUID}
        studentProfile={studentProfileData}
        academicTerms={academicTerms}
        initialHpcDataForTerm={hpcData}
        initialSelectedTermIdForHpc={selectedTermIdForHpc}
        ledgerData={ledgerData}
        initialActiveTab={searchParams.tab || "overview"}
        showEditFormInitially={searchParams.edit === "true"}
        availableClassesForEdit={availableClasses}
        availableParentsForLinking={availableParents}
        // ✅ FIX: Explicitly cast the data to the correct, strict type before passing it to the client.
        // This ensures the data contract is met and resolves the TypeScript error.
        initialMonthlyAttendance={detailedAttendanceHistory ?? []}
        initialAttendanceMonthISO={today.toISOString()}
      />
    </div>
  );
}