import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
// ✅ This is where the function is finally used
import { getTransportDashboardData } from "@/lib/actions/transport/dashboard";
import { TransportDashboardClient } from "./_components/client";
import PageHeader from "@/components/admin/layout/PageHeader";

// This is the Server Component for the dashboard route
export default async function TransportDashboardPage({ params }: { params: Promise<{ preschoolIdentifier: string }> }) {
    const { preschoolIdentifier } = await params;

    // 1. Fetch layout and authorization data
    const layoutData = await getSharedLayoutData(preschoolIdentifier);
    if (!layoutData || layoutData.role !== 'admin') { // Or your specific transport manager role
        notFound();
    }
    const preschoolId = layoutData.preschool.id;

    // 2. Call the "unused" server action to fetch the dashboard data
    const dashboardData = await getTransportDashboardData(preschoolId);

    // 3. Handle the case where data fetching fails
    if (!dashboardData) {
        return (
            <div className="space-y-6">
                <PageHeader 
                    title="Transport Dashboard" 
                    description="An overview of your school's transport operations."
                />
                <div className="p-8 text-center text-destructive border rounded-lg">
                    Error: Could not load dashboard data. Please check the server logs or try again later.
                </div>
            </div>
        );
    }
    
    // 4. Pass the fetched data to the client component for rendering
    return (
        <div className="space-y-6">
            <PageHeader 
                title="Transport Dashboard" 
                description="An overview of your school's transport operations."
            />
            <TransportDashboardClient 
                data={dashboardData} 
                preschoolIdentifier={preschoolIdentifier}
            />
        </div>
    );
}