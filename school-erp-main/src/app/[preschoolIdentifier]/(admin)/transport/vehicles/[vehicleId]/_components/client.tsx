"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type VehicleDetails, type VehicleFuelLog } from "@/lib/types/transportTypes";
import { DocumentsTab } from './DocumentsTab';
// ✅ Import the new, real component
import { MaintenanceTab } from './MaintenanceTab';

// The Fuel Log tab is now the only placeholder
const FuelLogTab = ({ fuelLogs }: { fuelLogs: VehicleFuelLog[] }) => <div className="p-4 border rounded-lg text-center text-muted-foreground">Fuel Log Tab placeholder ({fuelLogs.length} records)</div>;

interface VehicleDetailClientProps {
    initialData: VehicleDetails;
    vehicleId: string;
}

export function VehicleDetailClient({ initialData, vehicleId }: VehicleDetailClientProps) {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold">{initialData.vehicle.vehicle_number}</h1>
                    <p className="text-muted-foreground">{initialData.vehicle.model} - Capacity: {initialData.vehicle.capacity}</p>
                </div>
            </div>
            
            <Tabs defaultValue="documents" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="documents">Documents</TabsTrigger>
                    <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
                    <TabsTrigger value="fuel_log">Fuel Log</TabsTrigger>
                </TabsList>
                
                <TabsContent value="documents" className="mt-4">
                    <DocumentsTab initialDocuments={initialData.documents} vehicleId={vehicleId} />
                </TabsContent>
                <TabsContent value="maintenance" className="mt-4">
                    {/* ✅ Use the real component, passing the correctly typed props */}
                    <MaintenanceTab initialMaintenanceLogs={initialData.maintenance} vehicleId={vehicleId} />
                </TabsContent>
                <TabsContent value="fuel_log" className="mt-4">
                    <FuelLogTab fuelLogs={initialData.fuelLogs} />
                </TabsContent>
            </Tabs>
        </div>
    );
}