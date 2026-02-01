import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import { createClient } from '@/lib/supabase/server';
import type { StudentHpcObservationData } from "@/lib/types/hpcTypes";
// Import all required actions
import { getClassDetailsById } from "@/lib/actions/classActions";
import { getStudentsByClassId } from "@/lib/actions/studentActions";
import { getAcademicTermsForPreschool } from "@/lib/actions/academicYearActions";
import {
  getHpcStructure,
  getHpcObservationScales,
  getStudentHpcObservationsForTerm,
} from "@/lib/actions/hpcActions";
import { getHpcSummaryForStudentTerm } from "@/lib/actions/hpcAdmin/getSummaryforStudents";
import { getTeacherLayoutData } from "@/lib/actions/teacherActions";

import HpcAssessmentClientPage from "./client";

// ... (Interface and Metadata function remain the same) ...
interface ClassAssessmentsPageProps {
  params: Promise<{
    preschoolIdentifier: string;
    classId: string;
  }>;
  searchParams: Promise<{
    studentId?: string;
    termId?: string;
  }>;
}

export async function generateMetadata(props: ClassAssessmentsPageProps): Promise<Metadata> {
  const params = await props.params;
  const classDetails = await getClassDetailsById(params.preschoolIdentifier, params.classId);
  return {
    title: classDetails ? `Assessments - ${classDetails.name}` : "Class Assessments",
  };
}

export default async function ClassAssessmentsServerPage(props: ClassAssessmentsPageProps) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { preschoolIdentifier, classId } = params;
  const selectedStudentId = searchParams.studentId;
  const selectedTermId = searchParams.termId;

  // ... (User and teacher auth logic remains the same) ...
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?role=teacher`);
  const teacherLayoutData = await getTeacherLayoutData(preschoolIdentifier, user.id);
  if (!teacherLayoutData?.staffId) notFound();
  const { staffId: currentStaffId, preschoolId: actualPreschoolUUID } = teacherLayoutData;

  const classDetails = await getClassDetailsById(actualPreschoolUUID, classId);
  if (!classDetails) notFound();

  // Fetch all static data concurrently
  const [studentsInClass, academicTerms, hpcStructure, observationScales] = await Promise.all([
    getStudentsByClassId(actualPreschoolUUID, classId),
    getAcademicTermsForPreschool(actualPreschoolUUID),
    getHpcStructure(actualPreschoolUUID),
    getHpcObservationScales(actualPreschoolUUID),
  ]);

  // Fetch dynamic, selection-based data
  let studentObservations: StudentHpcObservationData[] = [];
  let hpcSummary = null; // ✅ ADD: Initialize summary as null
  if (selectedStudentId && selectedTermId) {
    // Fetch both observations and summary when student/term is selected
    [studentObservations, hpcSummary] = await Promise.all([
        getStudentHpcObservationsForTerm(actualPreschoolUUID, selectedStudentId, selectedTermId),
        getHpcSummaryForStudentTerm(actualPreschoolUUID, selectedStudentId, selectedTermId),
    ]);
  }

  const activeTerm = academicTerms.find(term => term.is_active_for_data_entry);
  const defaultTermId = selectedTermId || activeTerm?.term_id || academicTerms[0]?.term_id || "";

  return (
    <div className="space-y-6">
      <Link href={`/${preschoolIdentifier}/class/${classId}/overview`} className="...">
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Class Overview ({classDetails.name})
      </Link>
      <div className="pb-4 border-b">
        <h1 className="text-3xl font-bold">Holistic Progress Card Assessments</h1>
        <p className="text-muted-foreground">Class: {classDetails.name}</p>
      </div>
      <HpcAssessmentClientPage
        preschoolId={actualPreschoolUUID}
        classId={classId}
        currentStaffId={currentStaffId}
        students={studentsInClass}
        academicTerms={academicTerms.map(t => ({ id: t.term_id, name: t.name }))}
        hpcStructure={hpcStructure}
        observationScales={observationScales}
        initialSelectedStudentId={selectedStudentId}
        initialSelectedTermId={defaultTermId}
        initialObservations={studentObservations}
        initialHpcSummary={hpcSummary}
      />
    </div>
  );
}