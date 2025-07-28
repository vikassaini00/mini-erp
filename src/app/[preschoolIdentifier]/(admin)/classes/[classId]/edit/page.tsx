// src/app/[preschoolIdentifier]/(admin)/classes/[classId]/edit/page.tsx

import ClassForm from "@/components/admin/classes/ClassForm";
import { getFormDataDependencies, getClassEditData } from "@/lib/actions/classSetupActions";
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import { getSupabaseServerClientWithSession } from "@/lib/supabase/session";

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ClassLocalFormState } from "@/components/admin/classes/ClassForm";

// --- SEO Meta ---
export async function generateMetadata(
  props: {
    params: Promise<{ preschoolIdentifier: string; classId: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  return { title: `Edit Class - ${params.classId}` }; // now `params` is used
}

// --- PAGE COMPONENT ---
export default async function EditClassPage(
  props: {
    params: Promise<{ preschoolIdentifier: string; classId: string }>;
  }
) {
  const params = await props.params;
  const { preschoolIdentifier, classId } = params;

  // Step 1: Get current authenticated user session
  const { user } = await getSupabaseServerClientWithSession();
  if (!user) redirect("/login");

  // Step 2: Get layout data (also checks admin access)
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData) {
    return (
      <div className="p-6 text-center text-destructive">
        You are not authorized to edit classes for this preschool.
      </div>
    );
  }

  const actualPreschoolId = layoutData.preschool.id;

  // Step 3: Fetch class edit data and form dependencies
  const [initialData, formDataDeps] = await Promise.all([
    getClassEditData(actualPreschoolId, classId),
    getFormDataDependencies(actualPreschoolId),
  ]);

  if (!initialData) {
    notFound();
  }

  // ✅ Step 4: Normalize the data to match ClassLocalFormState
  const normalizedInitialData: Partial<ClassLocalFormState> = {
    ...initialData,
    section: initialData.section ?? undefined,
    capacity:
      initialData.capacity !== null && initialData.capacity !== undefined
        ? String(initialData.capacity)
        : undefined,
    room_number: initialData.room_number ?? undefined,
    description: initialData.description ?? undefined,
    academic_year_id: initialData.academic_year_id ?? undefined,
    homeroom_teacher_id: initialData.homeroom_teacher_id ?? undefined,
    is_active: initialData.is_active ?? true,
  };

  // Step 5: Render the form
  return (
    <div className="space-y-4">
      <Link
        href={`/${preschoolIdentifier}/admin/classes`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-2"
      >
        <ChevronLeft className="mr-1 h-4 w-4" />
        Back to Classes List
      </Link>

      <ClassForm
        preschoolId={actualPreschoolId}
        preschoolIdentifierFromUrl={preschoolIdentifier}
        classId={classId}
        initialData={normalizedInitialData}
        academicYears={formDataDeps.academicYears}
        availableTeachers={formDataDeps.availableTeachers}
      />
    </div>
  );
}
