import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import PageHeader from "@/components/admin/layout/PageHeader";
import { LeaveTypesClient } from "./_components/leave-types-client";
import { createClient } from "@/lib/supabase/server";

// This server action could be moved to `leave.ts` if preferred
async function getLeaveTypes(preschoolId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('leave_types')
        .select('*')
        .eq('preschool_id', preschoolId)
        .order('name');
    if (error) {
        console.error("Error fetching leave types:", error);
        return [];
    }
    return data;
}

export default async function HrSettingsPage({ params }: { params: Promise<{ preschoolIdentifier: string }>}) {
    const { preschoolIdentifier } =await  params;
    const layoutData = await getSharedLayoutData(preschoolIdentifier);
    if (!layoutData || layoutData.role !== 'admin') {
        notFound();
    }
    const preschoolId = layoutData.preschool.id;
    const initialLeaveTypes = await getLeaveTypes(preschoolId);

    return (
        <div className="space-y-6">
            <PageHeader
                title="HR Settings"
                description="Manage leave policies and other human resources configurations."
            />
            <LeaveTypesClient 
                initialData={initialLeaveTypes} 
                preschoolId={preschoolId} 
            />
        </div>
    );
}