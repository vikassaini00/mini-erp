// src/app/[preschoolIdentifier]/(admin)/students/page.tsx

import ManageStudentsClientPage from "./client";
import type { StudentListItem } from "@/lib/types/studentTypes";
import type { ClassFilterItem } from "@/lib/types/feeTypes";

import { 
    fetchStudentsListAction, 
    fetchClassesForFilterAction 
} from "@/lib/actions/studentActions";
import { getPreschoolDetailsByIdentifier } from "@/lib/actions/adminDashboardActions";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

// ✅ We need our unified layout function
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";

// --- HELPER FUNCTION 1: GENERATE METADATA ---
// This function remains as it was. It's well-designed for its purpose.
export async function generateMetadata(props: { params: Promise<{ preschoolIdentifier: string }> }): Promise<Metadata> {
  const params = await props.params;
  const preschool = await getPreschoolDetailsByIdentifier(params.preschoolIdentifier);
  return {
    title: preschool ? `Manage Students - ${preschool.name}` : "Manage Students",
  };
}


// --- HELPER FUNCTION 2: GET PAGE-SPECIFIC DATA ---
// ✅ This function is now included in the file, resolving the error.
interface StudentsPageDataParams {
  actualPreschoolUUID: string;
  query?: string;
  classFilter?: string;
  statusFilter?: string;
  page?: number;
}

async function getStudentsPageData({
  actualPreschoolUUID,
  query,
  classFilter,
  statusFilter,
  page = 1,
}: StudentsPageDataParams): Promise<{
  initialStudents: StudentListItem[];
  availableClasses: ClassFilterItem[];
  totalCount: number;
  fetchError?: string;
}> {
  const [studentResult, classesResult] = await Promise.all([
    fetchStudentsListAction({
      preschoolId: actualPreschoolUUID,
      query,
      classId: classFilter,
      status: statusFilter,
      page,
      limit: 15,
    }),
    fetchClassesForFilterAction(actualPreschoolUUID)
  ]);

  return {
    initialStudents: studentResult.students || [],
    availableClasses: classesResult || [],
    totalCount: studentResult.totalCount || 0,
    fetchError: studentResult.error,
  };
}


// --- MAIN PAGE COMPONENT ---
export default async function ManageStudentsServerPage(
  props: {
    params: Promise<{ preschoolIdentifier: string }>;
    searchParams?: Promise<{ query?: string; class?: string; status?: string; page?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { preschoolIdentifier } = params;

  // Use our single, unified function for auth and initial data
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }

  const actualPreschoolUUID = layoutData.preschool.id;
  const preschoolName = layoutData.preschool.name;

  // Fetch the page-specific data using the helper function
  const currentPage = Number(searchParams?.page) || 1;
  const data = await getStudentsPageData({
    actualPreschoolUUID: actualPreschoolUUID,
    query: searchParams?.query,
    classFilter: searchParams?.class,
    statusFilter: searchParams?.status,
    page: currentPage,
  });

  // Render error state or the main client component
  if (data.fetchError && data.initialStudents.length === 0) {
    return (
        <div className="space-y-4 p-4 md:p-6">
             <Link href={`/${preschoolIdentifier}/admin-dashboard`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
                <ChevronLeft className="mr-1 h-4 w-4"/> Back to Dashboard ({preschoolName})
            </Link>
            <Card className="border-destructive bg-destructive/10">
                <CardHeader>
                    <CardTitle className="text-destructive">Error Loading Students</CardTitle>
                    <CardDescription className="text-destructive/80">
                        We encountered an issue fetching the student list: {data.fetchError}
                    </CardDescription>
                </CardHeader>
            </Card>
        </div>
    );
  }

  return (
    <div className="space-y-4">
      <Link href={`/${preschoolIdentifier}/admin-dashboard`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Admin Dashboard ({preschoolName})
      </Link>
      <ManageStudentsClientPage
        preschoolId={actualPreschoolUUID}
        initialStudents={data.initialStudents}
        availableClasses={data.availableClasses}
        totalCount={data.totalCount}
      />
    </div>
  );
}