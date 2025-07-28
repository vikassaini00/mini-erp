// src/app/[preschoolIdentifier]/(admin)/students/[studentId]/hpc/page.tsx

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { fetchStudentHPCDataForPeriodAction } from '@/lib/actions/hpcAdmin';
import { getPreschoolDetailsByIdentifier } from "@/lib/actions/adminDashboardActions";

import {
  fetchStudentDetailsForHPCPage,
  fetchAvailableHPCPeriodsAction,
} from "@/lib/actions/hpcAdminActions";
import type {
  HPCPeriodOption,
  StudentHPCData,
} from "@/lib/types/hpcTypes";
import StudentHPCClientPage from "./client";
import type { HPCStudentShortDetails } from "@/lib/types/hpcTypes";

interface HPCPageProps {
  params: Promise<{
    preschoolIdentifier: string;
    studentId: string;
  }>;
  searchParams?: Promise<{
    periodId?: string;
    tab?: string;
  }>;
}

export async function generateMetadata(props: HPCPageProps): Promise<Metadata> {
  const params = await props.params;
  const { preschoolIdentifier, studentId } = params;

  const preschool = await getPreschoolDetailsByIdentifier(preschoolIdentifier);
  if (!preschool) return { title: "Holistic Progress Card" };

  const student = await fetchStudentDetailsForHPCPage(preschool.id, studentId);
  const fullName = student?.name || "Unknown Student";

  return {
    title: `HPC: ${fullName} - ${preschool.name}`,
  };
}

async function getHPCPageServerData(
  actualPreschoolUUID: string,
  studentId: string,
  requestedPeriodId?: string
): Promise<{
  studentName: string;
  studentClassName: string;
  studentClassId: string;
  availablePeriods: HPCPeriodOption[];
  initialHPCData: StudentHPCData | null;
  initialSelectedPeriodId?: string;
  error?: string;
} | null> {
  const rawStudentDetails: HPCStudentShortDetails | null = await fetchStudentDetailsForHPCPage(
    actualPreschoolUUID,
    studentId
  );

  if (!rawStudentDetails) {
    console.warn(`[HPC_PAGE_SERVER] Student not found: ${studentId}`);
    return null;
  }

  const studentDetails = {
    name: rawStudentDetails.name,
    class_name: rawStudentDetails.class_name || "N/A",
    class_id: rawStudentDetails.class_id || "",
  };

  const availablePeriods = await fetchAvailableHPCPeriodsAction(actualPreschoolUUID);

  let selectedPeriodId = requestedPeriodId;
  if (!selectedPeriodId && availablePeriods.length > 0) {
    selectedPeriodId = availablePeriods[0].value;
  }

  let hpcDataForPeriod: StudentHPCData | null = null;
  if (selectedPeriodId) {
    hpcDataForPeriod = await fetchStudentHPCDataForPeriodAction(
      actualPreschoolUUID,
      studentId,
      selectedPeriodId
    );
  }

  return {
    studentName: studentDetails.name,
    studentClassName: studentDetails.class_name,
    studentClassId: studentDetails.class_id,
    availablePeriods,
    initialHPCData: hpcDataForPeriod,
    initialSelectedPeriodId: selectedPeriodId,
  };
}

export default async function StudentHPCServerPage(props: HPCPageProps) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { preschoolIdentifier, studentId } = params;

  const actualPreschoolUUID = preschoolIdentifier;
  const adminStaffId = "ADMIN_STAFF_ID_PLACEHOLDER"; // Replace with real staff ID

  const pageData = await getHPCPageServerData(
    actualPreschoolUUID,
    studentId,
    searchParams?.periodId
  );

  if (!pageData) {
    return (
      <div className="p-6 text-center">
        <h1 className="text-xl font-semibold text-destructive">Student Not Found</h1>
        <p>The student profile you are trying to access does not exist or you do not have permission.</p>
        <Button asChild variant="link" className="mt-4">
          <Link href={`/${preschoolIdentifier}/admin/students`}>Back to Students List</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href={`/${preschoolIdentifier}/admin/students/${studentId}/profile`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-2"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Student Profile ({pageData.studentName})
      </Link>
      <StudentHPCClientPage
        preschoolId={actualPreschoolUUID}
        adminStaffId={adminStaffId}
        studentId={studentId}
        studentName={pageData.studentName}
        studentClassName={pageData.studentClassName}
        studentClassId={pageData.studentClassId}
        availablePeriods={pageData.availablePeriods}
        initialHPCData={pageData.initialHPCData}
        initialSelectedPeriodId={pageData.initialSelectedPeriodId}
      />
    </div>
  );
}
