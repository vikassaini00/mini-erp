// src/app/[preschoolIdentifier]/(admin)/classes/new/page.tsx

import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";

import { Button } from "@/components/ui/button";
import ClassForm from "@/components/admin/classes/ClassForm";

import {
  fetchAcademicYearsForFormAction,
  fetchTeachersForFormAction,
} from "@/lib/actions/classSetupActions";
import { getPreschoolDetailsByIdentifier } from "@/lib/actions/adminDashboardActions";

interface PageProps {
  params: Promise<{
    preschoolIdentifier: string;
  }>;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  const preschool = await getPreschoolDetailsByIdentifier(params.preschoolIdentifier);
  return {
    title: preschool
      ? `Create New Class - ${preschool.name}`
      : "Create New Class",
  };
}

export default async function NewClassPage(props: PageProps) {
  const params = await props.params;
  const { preschoolIdentifier } = params;

  // Validate preschool
  const preschool = await getPreschoolDetailsByIdentifier(preschoolIdentifier);
  if (!preschool) {
    console.warn(`[NEW_CLASS_PAGE] Preschool not found: ${preschoolIdentifier}`);
    notFound();
  }

  const actualPreschoolUUID = preschool.id;

  // Fetch dropdown data
  const [academicYears, availableTeachers] = await Promise.all([
    fetchAcademicYearsForFormAction(actualPreschoolUUID),
    fetchTeachersForFormAction(actualPreschoolUUID),
  ]);

  return (
    <div className="space-y-6 max-w-3xl mx-auto p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Create New Class for {preschool.name}
        </h1>
        <Button variant="outline" asChild size="sm">
          <Link
            href={`/${preschoolIdentifier}/admin/classes`}
            className="inline-flex items-center"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Classes List
          </Link>
        </Button>
      </div>

      <ClassForm
        preschoolId={actualPreschoolUUID}
        preschoolIdentifierFromUrl={preschoolIdentifier}
        academicYears={academicYears}
        availableTeachers={availableTeachers}
        classId={undefined}
      />
    </div>
  );
}
