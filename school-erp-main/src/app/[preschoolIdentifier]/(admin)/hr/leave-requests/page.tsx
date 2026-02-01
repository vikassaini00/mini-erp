import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
// ✅ Make sure this import points to the correct, updated action file
import { getLeaveRequestsForAdmin } from "@/lib/actions/staff/leave"; // Or your correct path
import { LeaveRequestsClient } from "./_components/client";
import PageHeader from "@/components/admin/layout/PageHeader";

export default async function LeaveRequestsPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  if (!layoutData?.preschool?.id || layoutData.role !== 'admin') {
    return notFound();
  }
  const preschoolId = layoutData.preschool.id;
  const reviewingStaffId = layoutData.user.roleSpecificId;
  // ✅ Ensure you are calling the correct function here
  const leaveRequests = await getLeaveRequestsForAdmin(preschoolId);

  // Your debugging logs
  if (!leaveRequests || leaveRequests.length === 0) {
      console.log(`No leave applications found for preschool: ${preschoolId}`);
  }
  console.log('Initial leave requests to render:', leaveRequests);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Requests"
        description="Review and process pending leave applications from staff."
      />
      <LeaveRequestsClient
        initialRequests={leaveRequests}
        preschoolId={preschoolId}
        reviewingStaffId={reviewingStaffId}
      />
    </div>
  );
}