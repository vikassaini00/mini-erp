// src/app/[preschoolIdentifier]/(teacher)/class/[classId]/students/page.tsx
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";

import { getStudentsByClassId } from "@/lib/actions/studentActions";
import { getClassDetailsById } from "@/lib/actions/classActions"; // To get class name for title
// import { getTeacherLayoutDataFromStaff } from "@/lib/actions/teacherActions"; // If needed for preschool UUID resolution

import StudentRosterClientPage from "./client"; // We'll create this next
import { Button } from "@/components/ui/button";

interface ClassStudentsPageProps {
  params: Promise<{
    preschoolIdentifier: string;
    classId: string;
  }>;
}

export async function generateMetadata(props: ClassStudentsPageProps): Promise<Metadata> {
  const params = await props.params;
  // For simplicity, assuming preschoolIdentifier is usable directly or you resolve it.
  // Fetch class name for a more descriptive title
  const classDetails = await getClassDetailsById(params.preschoolIdentifier, params.classId);
  const pageTitle = classDetails
    ? `Students - ${classDetails.name} | ${params.preschoolIdentifier}`
    : `Class Students | ${params.preschoolIdentifier}`;
  return {
    title: pageTitle,
  };
}

export default async function ClassStudentsServerPage(props: ClassStudentsPageProps) {
  const params = await props.params;
  const { preschoolIdentifier, classId } = params;

  // --- AUTH & Preschool UUID Resolution (if preschoolIdentifier is a slug) ---
  // const teacherAuthUserId = "YOUR_STAFF_AUTH_USER_ID_HERE"; // From session
  // const layoutData = await getTeacherLayoutDataFromStaff(preschoolIdentifier, teacherAuthUserId);
  // if (!layoutData) notFound();
  // const actualPreschoolUUID = layoutData.preschoolId;
  // For now, assume preschoolIdentifier from URL IS the actual UUID
  const actualPreschoolUUID = preschoolIdentifier;
  // ---

  const [students, classDetails] = await Promise.all([
    getStudentsByClassId(actualPreschoolUUID, classId),
    getClassDetailsById(actualPreschoolUUID, classId) // Fetch class name for context
  ]);

  if (!classDetails) {
    console.warn(`[CLASS_STUDENTS_PAGE] Class not found: ClassID ${classId}, PreschoolID ${actualPreschoolUUID}`);
    // Or redirect to teacher dashboard with an error message
    return (
        <div className="p-6 text-center">
            <h2 className="text-xl font-semibold text-destructive">Class Not Found</h2>
            <p className="text-muted-foreground">The class roster you are trying to view does not exist or is not active.</p>
            <Link href={`/${preschoolIdentifier}/teacher-dashboard`} className="mt-4 inline-block">
                <Button variant="outline">Back to Dashboard</Button>
            </Link>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href={`/${preschoolIdentifier}/class/${classId}/overview`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-2"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Class Overview ({classDetails.name})
      </Link>

      <div className="pb-4 border-b">
        <h1 className="text-3xl font-bold tracking-tight">Student Roster</h1>
        <p className="text-muted-foreground">
          Class: {classDetails.name} {classDetails.section && `(${classDetails.section})`}
        </p>
      </div>

      <StudentRosterClientPage
        preschoolIdentifier={preschoolIdentifier}
        classId={classId}
        students={students}
      />
    </div>
  );
}