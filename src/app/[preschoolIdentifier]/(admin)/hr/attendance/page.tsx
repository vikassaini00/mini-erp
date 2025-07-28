import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { getStaffAttendanceByDate } from "@/lib/actions/staff/attendance"; // Assuming this is the correct path
import PageHeader from "@/components/admin/layout/PageHeader";
import { StaffAttendanceClient } from "./_components/client";
import { format } from 'date-fns';

export const metadata: Metadata = {
  title: "Staff Attendance",
};

export default async function StaffAttendancePage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
    // Await and resolve params as per Next.js 15
    const { preschoolIdentifier } = await params;
    
    // Authorization
    const layoutData = await getSharedLayoutData(preschoolIdentifier);
    if (!layoutData || layoutData.role !== 'admin' || !layoutData.preschool?.id) {
        notFound();
    }
    const preschoolId = layoutData.preschool.id;

    // The server ONLY fetches data for today's date.
    const today = format(new Date(), 'yyyy-MM-dd');
    const initialStaffRoster = await getStaffAttendanceByDate(preschoolId, today);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Staff Attendance"
                description="Manage daily attendance for all staff members."
            />
            {/* 
              Pass the initial roster and preschoolId to the client.
              The client component will now manage its own date state.
            */}
            <StaffAttendanceClient 
                initialRoster={initialStaffRoster}
                preschoolId={preschoolId}
            />
        </div>
    );
}