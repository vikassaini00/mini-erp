import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getVehicleDetails } from "@/lib/actions/transport/vehicles";
import { VehicleDetailClient } from "./_components/client";

// ✅ FIX: Update the component signature to use Promises for consistency.
export default async function VehicleDetailPage({
  params: promiseParams, // Rename the prop to indicate it's a promise
}: {
  params: Promise<{ preschoolIdentifier: string, vehicleId: string }>;
}) {
    // ✅ Await the promise to get the resolved params object.
    const params = await promiseParams;
    
    // The rest of your logic is already correct.
    const data = await getVehicleDetails(params.vehicleId);
    
    if (!data) {
        notFound();
    }

    return (
        <div className="space-y-6">
             <Link href={`/${params.preschoolIdentifier}/transport/vehicles`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
                <ChevronLeft className="mr-1 h-4 w-4" /> Back to All Vehicles
            </Link>
            <VehicleDetailClient 
                initialData={data} 
                vehicleId={params.vehicleId} 
            />
        </div>
    );
}