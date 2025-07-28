import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { getTransportRequests } from "@/lib/actions/transport/requests";
import PageHeader from "@/components/admin/layout/PageHeader";
import { RequestsClient } from "./_components/client";

export default async function TransportRequestsPage({ params }: { params: Promise<{ preschoolIdentifier: string }>}) {
    const { preschoolIdentifier } = await params;
    const layoutData = await getSharedLayoutData(preschoolIdentifier);
    if (!layoutData || layoutData.role !== 'admin') {
        notFound();
    }
    
    const requests = await getTransportRequests(layoutData.preschool.id);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Transport Requests"
                description="Review and approve parent requests for transport services."
            />
            <RequestsClient initialRequests={requests} />
        </div>
    );
}