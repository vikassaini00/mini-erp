import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import PageHeader from "@/components/admin/layout/PageHeader";
import { getPaginatedMonthlyAttendanceAction } from "@/lib/actions/staff/paginated_attendance";
import { AttendanceHistoryClient } from "./_components/client";

// Define the shape of the search parameters we expect from the URL
interface PageSearchParams {
  page?: string;
  limit?: string;
  month?: string;
  year?: string;
}

export const metadata: Metadata = {
  title: "My Attendance History",
};

export default async function MyAttendanceHistoryPage({
    params,
    searchParams,
}: {
    params: Promise<{ preschoolIdentifier: string }>;
    searchParams: Promise<PageSearchParams>;
}) {
    // Correctly await and resolve the async props
    const { preschoolIdentifier } = await params;
    const resolvedSearchParams = await searchParams;
    
    // Authorization
    const layoutData = await getSharedLayoutData(preschoolIdentifier);
    if (!layoutData?.user?.roleSpecificId || !layoutData.preschool?.id) {
        notFound();
    }
    
    const staffId = layoutData.user.roleSpecificId;
    const preschoolId = layoutData.preschool.id;

    // Set defaults for all parameters from the URL
    const today = new Date();
    const currentPage = Number(resolvedSearchParams.page) || 1;
    const limit = Number(resolvedSearchParams.limit) || 10;
    const month = Number(resolvedSearchParams.month) || today.getMonth() + 1;
    const year = Number(resolvedSearchParams.year) || today.getFullYear();

    // Fetch the paginated and filtered data
    const attendanceData = await getPaginatedMonthlyAttendanceAction({
      staffId,
      month,
      year,
      page: currentPage,
      limit,
    });

    return (
        <div className="space-y-6">
            <PageHeader
                title="My Attendance History"
                description="Review your monthly attendance log and request corrections if needed."
            />
            <AttendanceHistoryClient
                staffId={staffId}
                preschoolId={preschoolId}
                initialHistory={attendanceData.history}
                totalCount={attendanceData.totalCount}
                // Pass the resolved, plain object of filters to the client
                currentFilters={{ limit, month, year, page: currentPage }}
            />
        </div>
    );
}