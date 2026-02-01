// src/app/[preschoolIdentifier]/(teacher)/class/[classId]/daily-log/page.tsx

import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

// Import Actions
import { getClassDetailsById } from "@/lib/actions/classActions";
import { getStudentsByClassId } from "@/lib/actions/studentActions";
import { getTeacherLayoutData } from "@/lib/actions/teacherActions";
import { getDailyLogsAction } from "@/lib/actions/dailyLogActions";

// Import Types
import { 
    type StudentRosterItemForDropdown,
    PREDEFINED_ACTIVITY_TYPES, 
    PREDEFINED_MOODS 
} from "@/lib/types/dailyLogTypes";

// Import Client Component
import DailyLogClientPage from "./client";

// Import Supabase Server Client
import { createClient } from "@/lib/supabase/server";

interface DailyLogPageProps {
  params: Promise<{ preschoolIdentifier: string; classId: string; }>;
  searchParams: Promise<{ studentId?: string; date?: string; }>;
}

export async function generateMetadata(props: DailyLogPageProps): Promise<Metadata> {
  const params = await props.params;
  const classDetails = await getClassDetailsById(params.preschoolIdentifier, params.classId);
  return { title: classDetails ? `Daily Log - ${classDetails.name}` : "Class Daily Log" };
}

export default async function DailyLogServerPage(props: DailyLogPageProps) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { preschoolIdentifier, classId } = params;
  const filterStudentId = searchParams.studentId;
  const filterDate = searchParams.date || new Date().toISOString().split('T')[0];

  // --- REAL AUTHENTICATION & AUTHORIZATION BLOCK ---
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?role=teacher`);
  }

  const loggedInTeacherAuthUserId = user.id;
  const layoutData = await getTeacherLayoutData(preschoolIdentifier, loggedInTeacherAuthUserId);

  if (!layoutData || !layoutData.staffId) {
    console.error(`[DAILY_LOG_PAGE] Could not get teacher/staff details for user ${loggedInTeacherAuthUserId}.`);
    notFound();
  }

  const currentStaffId = layoutData.staffId;
  const actualPreschoolUUID = layoutData.preschoolId;
  // --- END OF AUTHENTICATION BLOCK ---

  // Fetch all necessary data in parallel
  const [classDetails, studentsRaw, dailyLogsResult] = await Promise.all([
    getClassDetailsById(actualPreschoolUUID, classId),
    getStudentsByClassId(actualPreschoolUUID, classId),
    getDailyLogsAction({
      preschoolId: actualPreschoolUUID,
      classId: classId,
      studentId: filterStudentId,
      logDate: filterDate,
      limit: 20, // Or whatever limit you prefer
    })
  ]);

  if (!classDetails) { 
    console.warn(`[DAILY_LOG_PAGE] Class with ID ${classId} not found.`);
    notFound(); 
  }

  // Map students for the dropdown
  const studentsForDropdown: StudentRosterItemForDropdown[] = studentsRaw.map(s => ({
    student_id: s.student_id,
    first_name: s.first_name,
    last_name: s.last_name,
  }));

  const { logs, totalCount, error: logsError } = dailyLogsResult;
  if (logsError) console.error(`[DAILY_LOG_PAGE] Error fetching logs: ${logsError}`);

  return (
    <div className="space-y-6">
      <Link href={`/${preschoolIdentifier}/class/${classId}/overview`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Class Overview ({classDetails.name})
      </Link>
      <div className="pb-4 border-b dark:border-neutral-700">
        <h1 className="text-3xl font-bold">Daily Activity Log</h1>
        <p className="text-muted-foreground">Class: {classDetails.name} {classDetails.section && `(${classDetails.section})`}</p>
      </div>
      {logsError && (
        <Card className="border-destructive">
          <CardHeader><CardTitle className="text-destructive text-sm">Error: {logsError}</CardTitle></CardHeader>
        </Card>
      )}
      <DailyLogClientPage
        preschoolId={actualPreschoolUUID}
        classId={classId}
        currentStaffId={currentStaffId}
        students={studentsForDropdown}
        initialLogs={logs}
        totalLogCount={totalCount}
        initialFilterDate={filterDate}
        initialFilterStudentId={filterStudentId}
        activityTypes={PREDEFINED_ACTIVITY_TYPES}
        moods={PREDEFINED_MOODS}
      />
    </div>
  );
}