import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { createClient } from "@/lib/supabase/server";
import { MyLeaveClient } from "./_components/client";
import PageHeader from "@/components/admin/layout/PageHeader";
import { type LeaveBalance, type ApplicationWithTypeName, type LeaveType } from "@/lib/types/hrTypes";

/**
 * A TypeScript type guard function.
 * It checks if an application object has a non-null `leave_type` property.
 * If it returns true, TypeScript knows the object matches the `ApplicationWithTypeName` type.
 * @param app - The application object to check.
 * @returns boolean indicating if the app is valid.
 */
function isApplicationWithTypeName(app: any): app is ApplicationWithTypeName {
    return app.leave_type !== null && typeof app.leave_type === 'object';
}

/**
 * Fetches all necessary leave data for the current staff member's "My Leave" page.
 * @param preschoolId The UUID of the current preschool.
 * @param staffId The UUID of the logged-in staff member.
 */
async function getMyLeavePageData(preschoolId: string, staffId: string) {
    // Correctly await the async createClient function
    const supabase = await createClient();
    
    const [balancesRes, applicationsRes, leaveTypesRes] = await Promise.all([
        supabase.rpc('get_staff_leave_balances', { p_staff_id: staffId }),
        supabase
          .from('leave_applications')
          .select('*, leave_type:leave_types(name)')
          .eq('staff_id', staffId)
          .order('start_date', { ascending: false }),
        supabase
          .from('leave_types')
          .select('*')
          .eq('preschool_id', preschoolId)
          .eq('is_active', true)
          .order('name')
    ]);

    // Error handling
    if (balancesRes.error) console.error("Error fetching leave balances:", balancesRes.error.message);
    if (applicationsRes.error) console.error("Error fetching leave applications:", applicationsRes.error.message);
    if (leaveTypesRes.error) console.error("Error fetching leave types:", leaveTypesRes.error.message);

    // Get the raw data which might contain nulls for `leave_type`
    const rawApplications = applicationsRes.data || [];

    // ✅ THE FIX: Filter the raw data using the type guard.
    // The resulting `applications` array is now guaranteed to be of type `ApplicationWithTypeName[]`.
    const applications: ApplicationWithTypeName[] = rawApplications.filter(isApplicationWithTypeName);

    return {
        balances: (balancesRes.data as LeaveBalance[]) || [],
        applications: applications, // This is now correctly and safely typed
        leaveTypes: (leaveTypesRes.data as LeaveType[]) || []
    };
}

export default async function MyLeavePage({ params }: { 
    // Correctly type the `params` prop as a Promise for Next.js 15
    params: Promise<{ preschoolIdentifier: string }> 
}) {
    // Correctly await the params object to resolve it
    const { preschoolIdentifier } = await params;
    const layoutData = await getSharedLayoutData(preschoolIdentifier);
    
    if (!layoutData?.user?.roleSpecificId || !layoutData.preschool?.id) {
        notFound();
    }
    
    const staffId = layoutData.user.roleSpecificId;
    const preschoolId = layoutData.preschool.id;

    const leaveData = await getMyLeavePageData(preschoolId, staffId);

    return (
        <div className="space-y-6">
            <PageHeader
                title="My Leave"
                description="View your leave balances, application history, and apply for new leave."
            />
            {/* The `initialApplications` prop now receives data with the correct shape, resolving the error. */}
            <MyLeaveClient
                preschoolId={preschoolId}
                staffId={staffId}
                initialBalances={leaveData.balances}
                initialApplications={leaveData.applications}
                availableLeaveTypes={leaveData.leaveTypes}
            />
        </div>
    );
}