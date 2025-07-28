// src/app/[preschoolIdentifier]/(teacher)/class/[classId]/assessments/page.tsx
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { createClient } from '@/lib/supabase/server';

import { getClassDetailsById } from "@/lib/actions/classActions";
import { getStudentsByClassId } from "@/lib/actions/studentActions";
import { getAcademicTermsForPreschool } from "@/lib/actions/academicYearActions";
import {
  getHpcStructure,
  getHpcObservationScales,
  getStudentHpcObservationsForTerm,
} from "@/lib/actions/hpcActions";
import { getTeacherLayoutData } from "@/lib/actions/teacherActions";

import HpcAssessmentClientPage from "./client";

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

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect(`/login?role=teacher`);
  }
  const loggedInTeacherAuthUserId = user.id;

  const teacherLayoutData = await getTeacherLayoutData(preschoolIdentifier, loggedInTeacherAuthUserId);
  if (!teacherLayoutData || !teacherLayoutData.staffId) {
    console.error(`[ASSESSMENTS_PAGE] Could not get teacher/staff details for user: ${loggedInTeacherAuthUserId}.`);
    notFound();
  }

  const currentStaffId = teacherLayoutData.staffId;
  const actualPreschoolUUID = teacherLayoutData.preschoolId;

  const classDetails = await getClassDetailsById(actualPreschoolUUID, classId);
  if (!classDetails) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] p-8 text-center">
        <h2 className="text-2xl font-semibold text-destructive mb-4">Class Not Found</h2>
        <p className="text-muted-foreground mb-6">
          The class details could not be loaded. It might not exist for this preschool or is currently inactive.
        </p>
        <Button asChild variant="outline">
          <Link href={`/${preschoolIdentifier}/teacher/teacher-dashboard`}>
            Back to Teacher Dashboard
          </Link>
        </Button>
      </div>
    );
  }

  const [studentsInClass, academicTerms, hpcStructure, observationScales] = await Promise.all([
    getStudentsByClassId(actualPreschoolUUID, classId),
    getAcademicTermsForPreschool(actualPreschoolUUID),
    getHpcStructure(actualPreschoolUUID),
    getHpcObservationScales(actualPreschoolUUID),
  ]);

  const studentObservations =
    selectedStudentId && selectedTermId
      ? await getStudentHpcObservationsForTerm(actualPreschoolUUID, selectedStudentId, selectedTermId)
      : [];

  const activeTerm = Array.isArray(academicTerms) ? academicTerms.find(term => term.is_active_for_data_entry) : undefined;
  const firstTerm = Array.isArray(academicTerms) && academicTerms.length > 0 ? academicTerms[0] : undefined;
  const defaultTermId = selectedTermId || activeTerm?.term_id || firstTerm?.term_id || "";

  return (
    <div className="space-y-6">
      <Link
        href={`/${preschoolIdentifier}/class/${classId}/overview`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-2"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Class Overview ({classDetails.name})
      </Link>

      <div className="pb-4 border-b dark:border-neutral-700">
        <h1 className="text-3xl font-bold tracking-tight">Holistic Progress Card Assessments</h1>
        <p className="text-muted-foreground">
          Class: {classDetails.name} {classDetails.section && `(${classDetails.section})`}
        </p>
      </div>

      <HpcAssessmentClientPage
        preschoolId={actualPreschoolUUID}
        classId={classId}
        currentStaffId={currentStaffId}
        students={studentsInClass}
        academicTerms={Array.isArray(academicTerms) ? academicTerms.map(t => ({ id: t.term_id, name: t.name })) : []}
        hpcStructure={hpcStructure}
        observationScales={observationScales}
        initialSelectedStudentId={selectedStudentId}
        initialSelectedTermId={defaultTermId}
        initialObservations={studentObservations}
      />
    </div>
  );
}
