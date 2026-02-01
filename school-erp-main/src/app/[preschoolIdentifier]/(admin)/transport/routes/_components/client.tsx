"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Edit } from 'lucide-react';
import { type TransportRouteWithDetails, type TransportStop } from '@/lib/types/transportTypes';
import { RouteFormModal } from './RouteFormModal';
import { StopFormModal } from './StopFormModal';

interface RoutesClientProps {
    initialRoutes: TransportRouteWithDetails[];
    preschoolId: string;
    formData: {
        vehicles: { vehicle_id: string; vehicle_number: string }[];
        staff: { staff_id: string; first_name: string; last_name: string }[];
    };
}

export function RoutesClient({ initialRoutes, preschoolId, formData }: RoutesClientProps) {
    const [selectedRoute, setSelectedRoute] = useState<TransportRouteWithDetails | null>(initialRoutes[0] || null);
    
    // State for modals
    const [isRouteModalOpen, setIsRouteModalOpen] = useState(false);
    const [routeToEdit, setRouteToEdit] = useState<TransportRouteWithDetails | null>(null);
    const [isStopModalOpen, setIsStopModalOpen] = useState(false);
    const [stopToEdit, setStopToEdit] = useState<TransportStop | null>(null);

    const handleOpenRouteModal = (route?: TransportRouteWithDetails) => {
        setRouteToEdit(route || null);
        setIsRouteModalOpen(true);
    };

    const handleOpenStopModal = (stop?: TransportStop) => {
        setStopToEdit(stop || null);
        setIsStopModalOpen(true);
    };

    return (
        <>
            <RouteFormModal
                isOpen={isRouteModalOpen}
                onClose={() => setIsRouteModalOpen(false)}
                initialData={routeToEdit}
                preschoolId={preschoolId}
                formData={formData}
            />
            {selectedRoute && (
                <StopFormModal
                    isOpen={isStopModalOpen}
                    onClose={() => setIsStopModalOpen(false)}
                    initialData={stopToEdit}
                    routeId={selectedRoute.route_id}
                />
            )}
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Route List */}
                <Card className="lg:col-span-1">
                    <CardHeader className="flex-row items-center justify-between">
                        <CardTitle>Routes</CardTitle>
                        <Button size="sm" onClick={() => handleOpenRouteModal()}>
                            <PlusCircle className="mr-2 h-4 w-4" /> New Route
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-2">
                            {initialRoutes.map(route => (
                                <li key={route.route_id}>
                                    <button 
                                        onClick={() => setSelectedRoute(route)}
                                        className={`w-full text-left p-3 rounded-md border ${selectedRoute?.route_id === route.route_id ? 'bg-muted ring-2 ring-primary' : 'hover:bg-muted/50'}`}
                                    >
                                        <p className="font-semibold">{route.route_name}</p>
                                        <p className="text-xs text-muted-foreground">{route.vehicle?.vehicle_number || "No vehicle assigned"}</p>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>

                {/* Right Column: Stops for Selected Route */}
                <Card className="lg:col-span-2">
                    {selectedRoute ? (
                        <>
                            <CardHeader className="flex-row items-center justify-between">
                                <div>
                                    <CardTitle>Stops for: {selectedRoute.route_name}</CardTitle>
                                    <p className="text-sm text-muted-foreground">Driver: {selectedRoute.driver ? `${selectedRoute.driver.first_name} ${selectedRoute.driver.last_name}` : "N/A"}</p>
                                </div>
                                <Button size="sm" onClick={() => handleOpenStopModal()}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> New Stop
                                </Button>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-3">
                                    {selectedRoute.stops.sort((a,b) => (a.sequence_order || 0) - (b.sequence_order || 0)).map(stop => (
                                        <li key={stop.stop_id} className="border p-3 rounded-md flex justify-between items-center">
                                            <div>
                                                <p className="font-medium">{stop.stop_name}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    Pickup: {stop.pickup_time || 'N/A'} | Drop: {stop.drop_time || 'N/A'} | Fee: ₹{stop.monthly_fee || 0}
                                                </p>
                                            </div>
                                            <Button variant="ghost" size="icon" onClick={() => handleOpenStopModal(stop)}><Edit className="h-4 w-4" /></Button>
                                        </li>
                                    ))}
                                    {selectedRoute.stops.length === 0 && <p className="text-center text-muted-foreground py-8">No stops have been added to this route.</p>}
                                </ul>
                            </CardContent>
                        </>
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <p className="text-muted-foreground">Select a route to view its stops.</p>
                        </div>
                    )}
                </Card>
            </div>
        </>
    );
}