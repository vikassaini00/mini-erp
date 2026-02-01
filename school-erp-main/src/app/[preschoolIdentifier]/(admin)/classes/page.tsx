// src/app/[preschoolIdentifier]/(admin)/classes/page.tsx
import ManageClassesClientPage from "./client";
import type { ClassListItem, AcademicYearFilterItem } from "./client";
import {
  fetchClassesListAction,
  fetchAcademicYearsForFilterAction,
} from "@/lib/actions/classActions";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getPreschoolDetailsByIdentifier } from "@/lib/actions/adminDashboardActions";
import { notFound } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface FetchClassesParamsForPage {
  actualPreschoolUUID: string;
  query?: string;
  academicYearId?: string;
  page?: number;
}

export async function generateMetadata(
  props: {
    params: Promise<{ preschoolIdentifier: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const { preschoolIdentifier } = await Promise.resolve(params); // ✅ Fix
  const preschool = await getPreschoolDetailsByIdentifier(preschoolIdentifier);
  return {
    title: preschool ? `Manage Classes - ${preschool.name}` : "Manage Classes",
  };
}

async function getClassesPageData({
  actualPreschoolUUID,
  query,
  academicYearId,
  page = 1,
}: FetchClassesParamsForPage): Promise<{
  initialClasses: ClassListItem[];
  availableAcademicYears: AcademicYearFilterItem[];
  totalCount: number;
  currentFilters: { query?: string; academicYearId?: string };
  fetchError?: string;
}> {
  const [classResult, academicYearsResult] = await Promise.all([
    fetchClassesListAction({
      preschoolId: actualPreschoolUUID,
      query,
      academicYearId,
      page,
      limit: 15,
    }),
    fetchAcademicYearsForFilterAction(actualPreschoolUUID),
  ]);

  return {
    initialClasses: classResult.classes || [],
    availableAcademicYears: academicYearsResult || [],
    totalCount: classResult.totalCount || 0,
    currentFilters: { query, academicYearId },
    fetchError: classResult.error,
  };
}

export default async function ManageClassesServerPage(
  props: {
    params: Promise<{ preschoolIdentifier: string }>;
    searchParams?: Promise<{ query?: string; academicYearId?: string; page?: string }>;
  }
) {
  const { preschoolIdentifier } = await Promise.resolve((await props.params)); // ✅ Fix
  const searchParams = await Promise.resolve((await props.searchParams) ?? {}); // ✅ Fix

  const preschool = await getPreschoolDetailsByIdentifier(preschoolIdentifier);
  if (!preschool) return notFound();

  const actualPreschoolUUID = preschool.id;
  const currentPage = Number(searchParams.page) || 1;

  const data = await getClassesPageData({
    actualPreschoolUUID,
    query: searchParams.query,
    academicYearId: searchParams.academicYearId,
    page: currentPage,
  });

  if (data.fetchError && data.initialClasses.length === 0) {
    return (
      <div className="space-y-4 p-4 md:p-6">
        <Link
          href={`/${preschoolIdentifier}/admin-dashboard`}
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
        >
          <ChevronLeft className="mr-1 h-4 w-4" />
          Back to Dashboard
        </Link>
        <Card className="border-destructive bg-destructive/10">
          <CardHeader>
            <CardTitle className="text-destructive">Error Loading Classes</CardTitle>
            <CardDescription className="text-destructive/80">
              We encountered an issue fetching the class list: {data.fetchError}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Link
        href={`/${preschoolIdentifier}/admin-dashboard`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
      >
        <ChevronLeft className="mr-1 h-4 w-4" />
        Back to Admin Dashboard ({preschool.name})
      </Link>
      <ManageClassesClientPage
        preschoolId={actualPreschoolUUID}
        initialClasses={data.initialClasses}
        availableAcademicYears={data.availableAcademicYears}
        totalCount={data.totalCount}
        currentFilters={data.currentFilters}
      />
    </div>
  );
}
