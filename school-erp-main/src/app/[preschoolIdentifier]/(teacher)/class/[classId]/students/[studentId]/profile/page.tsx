// src/app/[preschoolIdentifier]/(teacher)/class/[classId]/students/[studentId]/profile/page.tsx
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

import { createClient } from "@/lib/supabase/server";
import { getStudentProfileForTeacher } from "@/lib/actions/studentActions";
import { getTeacherLayoutData } from "@/lib/actions/teacherActions";

import StudentProfileClientPage from "./client";

// Fix: `params` is now a Promise that must be awaited
export default async function StudentProfileServerPage({
  params,
}: {
  params: Promise<{
    preschoolIdentifier: string;
    classId: string;
    studentId: string;
  }>;
}) {
  const { preschoolIdentifier, classId, studentId } = await params;

  console.log("✅ [1. PAGE PARAMS] Starting profile page render with:", {
    preschoolIdentifier,
    classId,
    studentId,
  });

  // Step 2: Auth
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.warn("❌ [2. AUTH] No authenticated user found. Redirecting to login.");
    redirect(`/login?role=teacher`);
  }

  console.log("✅ [2. AUTH] Authenticated user found. User ID:", user.id);

  // Step 3: Fetch teacher layout
  console.log("⏳ [3. FETCH TEACHER] Calling getTeacherLayoutData with:", {
    preschoolIdentifier,
    userId: user.id,
  });

  const teacherLayoutData = await getTeacherLayoutData(preschoolIdentifier, user.id);
  if (!teacherLayoutData) {
    console.error(
      "❌ [3. FETCH TEACHER] FAILED. getTeacherLayoutData returned null. This teacher may not belong to this preschool or their profile is missing."
    );
    notFound();
  }

  console.log("✅ [3. FETCH TEACHER] Teacher layout data found:", {
    staffId: teacherLayoutData.staffId,
    preschoolId: teacherLayoutData.preschoolId,
  });

  // Step 4: Fetch student profile
  console.log("⏳ [4. FETCH STUDENT] Calling getStudentProfileForTeacher with:", {
    studentId,
    teacherStaffId: teacherLayoutData.staffId,
    preschoolId: teacherLayoutData.preschoolId,
  });

  const profileData = await getStudentProfileForTeacher(
    studentId,
    teacherLayoutData.staffId,
    teacherLayoutData.preschoolId
  );

  if (!profileData) {
    console.error(
      "❌ [5. FINAL RESULT] FAILED. getStudentProfileForTeacher returned null. This is the final authorization failure point."
    );
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-semibold text-destructive">
          Student Not Found or Access Denied
        </h2>
        <p className="text-muted-foreground">
          You may not have permission to view this student&apos;s profile.
        </p>
        <Link
          href={`/${preschoolIdentifier}/class/${classId}/students`}
          className="mt-4 inline-block"
        >
          <Button variant="outline">Back to Student Roster</Button>
        </Link>
      </div>
    );
  }

  const resolvedClassId = profileData.student.classId ?? classId;

  return (
    <div className="space-y-6">
      <Link
        href={`/${preschoolIdentifier}/class/${resolvedClassId}/students`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-2"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Student Roster
      </Link>

      <StudentProfileClientPage profileData={profileData} />
    </div>
  );
}
