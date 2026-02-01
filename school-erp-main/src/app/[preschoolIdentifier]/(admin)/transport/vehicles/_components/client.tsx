"use client";

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Bus, Route } from 'lucide-react';
import { type VehicleWithRoute } from '@/lib/types/transportTypes';

interface VehiclesClientProps {
    initialVehicles: VehicleWithRoute[];
    preschoolId: string;
    preschoolIdentifier: string;
}

export function VehiclesClient({ initialVehicles, preschoolIdentifier }: VehiclesClientProps) {
    // State and handlers for a create/edit vehicle modal would go here
    // const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            {/* <VehicleFormModal isOpen={...} /> */}
            <div className="flex justify-end mb-4">
                <Button onClick={() => alert("Open Create Vehicle Modal")}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add New Vehicle
                </Button>
            </div>
            
            {initialVehicles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {initialVehicles.map(vehicle => (
                        <Card key={vehicle.vehicle_id} className="flex flex-col">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <CardTitle className="flex items-center gap-2">
                                        <Bus /> {vehicle.vehicle_number}
                                    </CardTitle>
                                    <Badge variant={vehicle.is_active ? 'default' : 'secondary'}>
                                        {vehicle.is_active ? 'Active' : 'Inactive'}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <p className="text-sm text-muted-foreground">{vehicle.model || 'N/A'}</p>
                                <p className="text-sm">Capacity: <strong>{vehicle.capacity}</strong></p>
                                <div className="flex items-center gap-2 mt-2 text-sm">
                                    <Route className="h-4 w-4 text-muted-foreground" />
                                    {vehicle.route ? (
                                        <span className="font-medium">{vehicle.route.route_name}</span>
                                    ) : (
                                        <span className="text-muted-foreground">Not assigned to a route</span>
                                    )}
                                </div>
                            </CardContent>
                            <CardFooter>
                               <Button asChild variant="outline" className="w-full">
                                   <Link href={`/${preschoolIdentifier}/transport/vehicles/${vehicle.vehicle_id}`}>Manage Details</Link>
                               </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 border rounded-lg">
                    <h3 className="text-xl font-semibold">No Vehicles Found</h3>
                    <p className="text-muted-foreground mt-2">Add your first vehicle to get started.</p>
                </div>
            )}
        </>
    );
}