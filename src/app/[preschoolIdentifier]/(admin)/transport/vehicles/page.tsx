import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { getVehiclesList } from "@/lib/actions/transport/vehicles";
import PageHeader from "@/components/admin/layout/PageHeader";
import { VehiclesClient } from "./_components/client";

export default async function ManageVehiclesPage({ params }: { params: Promise<{ preschoolIdentifier: string }>}) {
    const { preschoolIdentifier } = await params;
    const layoutData = await getSharedLayoutData(preschoolIdentifier);
    if (!layoutData || layoutData.role !== 'admin') {
        notFound();
    }
    
    const vehicles = await getVehiclesList(layoutData.preschool.id);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Vehicle Management"
                description="Manage your school's fleet, track documents, and log operational data."
            />
            <VehiclesClient 
                initialVehicles={vehicles} 
                preschoolId={layoutData.preschool.id}
                preschoolIdentifier={preschoolIdentifier}
            />
        </div>
    );
}