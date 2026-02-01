import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
// ✅ NEW, CLEANER IMPORTS
import { getRoutesAndStops } from "@/lib/actions/transport/routes";
import { getTransportFormData } from "@/lib/actions/transport/common";
import PageHeader from "@/components/admin/layout/PageHeader";
import { RoutesClient } from "./_components/client";

export default async function ManageRoutesPage({ params }: { params: Promise<{ preschoolIdentifier: string }>}) {
    const { preschoolIdentifier } = await params;

    const layoutData = await getSharedLayoutData(preschoolIdentifier);
    if (!layoutData || layoutData.role !== 'admin') {
        notFound();
    }
    const preschoolId = layoutData.preschool.id;

    // Fetch all required data in parallel using the new action names
    const [routes, formData] = await Promise.all([
        getRoutesAndStops(preschoolId),
        getTransportFormData(preschoolId)
    ]);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Route & Stop Management"
                description="Create and manage your school's transport network."
            />
            <RoutesClient 
                initialRoutes={routes}
                formData={formData}
                preschoolId={preschoolId}
            />
        </div>
    );
}