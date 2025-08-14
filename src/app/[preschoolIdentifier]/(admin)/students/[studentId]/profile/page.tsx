// src/app/[preschoolIdentifier]/(admin)/students/[studentId]/profile/page.tsx

import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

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
import { getStudentHpcProfileDataByTerm } from "@/lib/actions/hpcAdmin/getStudentHPCData";

// --- TYPE IMPORTS ---
import StudentProfileClientPage from "./client";
// We only need the types for data fetching and validation, not for transformation.
import type { StudentHPCData } from "@/lib/types/hpcTypes";

// --- METADATA ---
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
  params: Promise<{ preschoolIdentifier: string; studentId:string; }>;
  searchParams: Promise<{ tab?: string; termId?: string; edit?: "true"; }>;
}) {
  const params = await promiseParams;
  const searchParams = await promiseSearchParams;
  const { preschoolIdentifier, studentId } = params;

  // 1. Auth & Layout Data
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== "admin" || !layoutData.preschool?.id) {
    notFound();
  }
  const actualPreschoolUUID = layoutData.preschool.id;

  // 2. Date Setup for Attendance
  const today = new Date();

  // 3. Concurrent Data Fetching
  const [
    studentProfileData,
    academicTerms,
    ledgerData,
    availableClasses,
    availableParents,
    // This function returns `DetailedAttendanceRecord[]`
    detailedAttendanceHistory,
  ] = await Promise.all([
    getAdminStudentProfileById(params),
    getAcademicTermsForPreschool(actualPreschoolUUID),
    getStudentLedgerAction(actualPreschoolUUID, studentId),
    getActiveClassesForPreschool(actualPreschoolUUID),
    getAllParentsForPreschool(actualPreschoolUUID),
    // This action correctly fetches the data in the format needed by the client.
    getFullAttendanceHistoryForChild(studentId),
  ]);

  if (!studentProfileData) {
    console.warn("Student profile data not found, redirecting.", { studentId });
    notFound();
  }

  // 4. Handle Conditional HPC Data (This logic is correct and remains unchanged)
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
        
        // ✅ FIX: Pass the fetched data directly. No transformation is needed as the
        // client component expects the `DetailedAttendanceRecord[]` type that is
        // returned by the server action.
        initialMonthlyAttendance={detailedAttendanceHistory ?? []}
        
        initialAttendanceMonthISO={today.toISOString()}
      />
    </div>
  );
}