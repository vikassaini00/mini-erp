import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { fetchStudentHPCDataForPeriodAction } from '@/lib/actions/hpcAdmin';
import { getPreschoolDetailsByIdentifier } from "@/lib/actions/adminDashboardActions";
import { fetchStudentDetailsForHPCPage } from "@/lib/actions/hpcAdmin/fetchStudentDetails";
import {
  
  fetchAvailableHPCPeriodsAction,
} from "@/lib/actions/hpcAdmin/fetchHPCPeriods";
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

  console.log("[METADATA] Starting metadata generation for HPC page...");
  const preschool = await getPreschoolDetailsByIdentifier(preschoolIdentifier);
  if (!preschool) {
    console.warn("[METADATA] Preschool not found for identifier:", preschoolIdentifier);
    return { title: "Holistic Progress Card" };
  }

  const student = await fetchStudentDetailsForHPCPage(preschool.id, studentId);
  console.log("[METADATA] Fetched student for metadata:", student);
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
} | null> {
  console.log("--- [PAGE_HELPER] Starting getHPCPageServerData ---");
  console.log(`[PAGE_HELPER] Fetching details for student: ${studentId}`);
  
  const rawStudentDetails: HPCStudentShortDetails | null = await fetchStudentDetailsForHPCPage(
    actualPreschoolUUID,
    studentId
  );
  
  // ✅ LOG 1: See the direct result from the data fetching action.
  console.log("[PAGE_HELPER] Received rawStudentDetails object from action:", rawStudentDetails);

  if (!rawStudentDetails) {
    console.warn(`[PAGE_HELPER] Student not found: ${studentId}. Aborting.`);
    return null;
  }

  const studentDetails = {
    name: rawStudentDetails.name,
    class_name: rawStudentDetails.class_name || "N/A",
    class_id: rawStudentDetails.class_id || "", // Fallback to empty string
  };
  
  // ✅ LOG 2: Verify the class_id after processing and fallback.
  console.log("[PAGE_HELPER] Prepared studentClassId:", `"${studentDetails.class_id}"`);
  
  console.log("[PAGE_HELPER] Fetching available academic periods...");
  const availablePeriods = await fetchAvailableHPCPeriodsAction(actualPreschoolUUID);

  let selectedPeriodId = requestedPeriodId;
  if (!selectedPeriodId && availablePeriods.length > 0) {
    selectedPeriodId = availablePeriods[0].value;
    console.log("[PAGE_HELPER] No periodId in URL, defaulting to first available period:", selectedPeriodId);
  } else {
    console.log("[PAGE_HELPER] Using periodId from URL:", requestedPeriodId);
  }

  let hpcDataForPeriod: StudentHPCData | null = null;
  if (selectedPeriodId) {
    console.log(`[PAGE_HELPER] Fetching HPC data for period: ${selectedPeriodId}`);
    hpcDataForPeriod = await fetchStudentHPCDataForPeriodAction(
      actualPreschoolUUID,
      studentId,
      selectedPeriodId
    );
  } else {
    console.log("[PAGE_HELPER] No period selected, skipping HPC data fetch.");
  }
  
  const finalData = {
    studentName: studentDetails.name,
    studentClassName: studentDetails.class_name,
    studentClassId: studentDetails.class_id,
    availablePeriods,
    initialHPCData: hpcDataForPeriod,
    initialSelectedPeriodId: selectedPeriodId,
  };

  console.log("--- [PAGE_HELPER] Finished. Returning final data object ---");
  return finalData;
}

export default async function StudentHPCServerPage(props: HPCPageProps) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { preschoolIdentifier, studentId } = params;

  // Hardcoded for now, as in your original code
  const adminStaffId = "4db13a54-b5b0-4253-9a1b-25412f28d790";

  console.log("--- [SERVER_PAGE] Rendering StudentHPCServerPage ---");
  console.log(`[SERVER_PAGE] Params: studentId=${studentId}, periodId=${searchParams?.periodId}`);
  
  const pageData = await getHPCPageServerData(
    preschoolIdentifier, // Assuming preschoolIdentifier is the UUID
    studentId,
    searchParams?.periodId
  );
  
  // ✅ LOG 3: See the complete data object right before it's passed to the client component.
  console.log("[SERVER_PAGE] Final `pageData` object being passed to <StudentHPCClientPage>:", pageData);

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
        preschoolId={preschoolIdentifier}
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