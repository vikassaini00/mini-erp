import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import PageHeader from "@/components/admin/layout/PageHeader";
import { getSelfAttendanceStatus } from "@/lib/actions/staff/attendanceActions";
import { MyAttendanceClient } from "./_components/client";

export default async function MyAttendancePage({
    params
}: {
    params: Promise<{ preschoolIdentifier: string }>;
}) {
    const { preschoolIdentifier } = await params;
    
    // Authorization
    const layoutData = await getSharedLayoutData(preschoolIdentifier);
    if (!layoutData || !layoutData.preschool?.id) {
        notFound();
    }
    const preschoolId = layoutData.preschool.id;

    // Fetch initial status for today
    const initialAttendance = await getSelfAttendanceStatus(preschoolId);

    return (
        <div className="space-y-6">
            <PageHeader
                title="My Attendance"
                description="Mark your daily attendance here."
            />
            <MyAttendanceClient 
                preschoolId={preschoolId}
                initialAttendance={initialAttendance}
            />
        </div>
    );
}