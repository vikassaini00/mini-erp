"use client";

import React, { useState, useEffect, useTransition, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Trash2, Bus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { assignStudentToTransport, unassignStudentFromTransport } from '@/lib/actions/transport/assignments';
import type { TransportRouteWithDetails, TransportStop } from '@/lib/types/transportTypes';

const formSchema = z.object({
  routeId: z.string({ required_error: "Please select a route." }).uuid(),
  stopId: z.string({ required_error: "Please select a stop." }).uuid(),
});

type FormValues = z.infer<typeof formSchema>;

// This interface expects data that might have nulls, which is correct.
interface StudentTransportationClientProps {
    studentId: string;
    currentAssignment: {
        route: { route_id: string; route_name: string; }[] | null;
        stop: { stop_id: string; stop_name: string; monthly_fee: number | null; }[] | null;
    } | null;
    allRoutes: TransportRouteWithDetails[];
}

export function StudentTransportationClient({ studentId, currentAssignment, allRoutes }: StudentTransportationClientProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [availableStops, setAvailableStops] = useState<TransportStop[]>([]);
    
    // This memo cleans the incoming data into a more usable format. This is good practice.
    const cleanAssignment = useMemo(() => {
        if (!currentAssignment) return null;
        return {
            route: currentAssignment.route?.[0] || null,
            stop: currentAssignment.stop?.[0] || null,
        };
    }, [currentAssignment]);

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            // This safely sets defaults, using '' if the route or stop is null.
            routeId: cleanAssignment?.route?.route_id || '',
            stopId: cleanAssignment?.stop?.stop_id || '',
        }
    });
    
    const watchedRouteId = form.watch('routeId');

    // This effect correctly handles changes to the selected route.
    useEffect(() => {
        if (watchedRouteId) {
            const selectedRoute = allRoutes.find(r => r.route_id === watchedRouteId);
            const stops = selectedRoute?.stops || [];
            setAvailableStops(stops);
            if (!stops.some(s => s.stop_id === form.getValues('stopId'))) {
                form.setValue('stopId', '');
            }
        } else {
            setAvailableStops([]);
        }
    }, [watchedRouteId, allRoutes, form]);

    // This effect correctly sets up the initial state based on the current assignment.
    useEffect(() => {
        if (cleanAssignment?.route && cleanAssignment.route.route_id) { // Safely check if route exists and has route_id
            const initialRoute = allRoutes.find(r => r.route_id === cleanAssignment.route!.route_id);
            setAvailableStops(initialRoute?.stops || []);
        }
    }, [cleanAssignment, allRoutes]);

    const onSubmit = (values: FormValues) => {
        startTransition(async () => {
            const result = await assignStudentToTransport({ studentId, ...values });
            if (result.error) {
                toast.error("Failed to update assignment", { description: result.error });
            } else {
                toast.success("Transport assignment saved successfully!");
            }
        });
    };

    const handleUnassign = () => {
        if (confirm("Are you sure you want to unassign this student from all transport services?")) {
            startTransition(async () => {
                const result = await unassignStudentFromTransport(studentId);
                if (result.error) {
                    toast.error("Failed to unassign", { description: result.error });
                } else {
                    toast.success("Student unassigned successfully.");
                    form.reset({ routeId: '', stopId: '' });
                }
            });
        }
    };
    
    return (
        <Card className="max-w-2xl">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Bus /> Transport Assignment</CardTitle>
                <CardDescription>
                    {/* 
                        ✅✅✅ THIS IS THE FIX ✅✅✅
                        This code block checks if `cleanAssignment` and its `route` property both exist.
                        If they do, it safely displays the route name.
                        If either is null, it displays a fallback message, preventing the error.
                    */}
                    {cleanAssignment && cleanAssignment.route
                        ? `Currently assigned to Route: ${cleanAssignment.route.route_name}`
                        : "This student is not assigned to a route."}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField control={form.control} name="routeId" render={({ field }) => (
                            <FormItem><FormLabel>Route</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a route..." /></SelectTrigger></FormControl><SelectContent>{allRoutes.map(route => <SelectItem key={route.route_id} value={route.route_id}>{route.route_name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>
                        )} />
                        
                        <FormField control={form.control} name="stopId" render={({ field }) => (
                            <FormItem><FormLabel>Stop</FormLabel><Select onValueChange={field.onChange} value={field.value} disabled={!watchedRouteId || availableStops.length === 0}><FormControl><SelectTrigger><SelectValue placeholder={!watchedRouteId ? "Select a route first" : "Select a stop..."} /></SelectTrigger></FormControl><SelectContent>{availableStops.map(stop => <SelectItem key={stop.stop_id} value={stop.stop_id}>{`${stop.stop_name} (Fee: ₹${stop.monthly_fee || 0})`}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>
                        )} />
                        
                        <div className="flex justify-between items-center pt-4">
                            {/* This correctly shows the button only if there's an assignment */}
                            {cleanAssignment && (
                                <Button type="button" variant="destructive" onClick={handleUnassign} disabled={isPending}>
                                    <Trash2 className="mr-2 h-4 w-4" /> Unassign
                                </Button>
                            )}
                            <div className="flex-grow" />
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" onClick={() => router.back()} disabled={isPending}>Cancel</Button>
                                <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Assignment'}</Button>
                            </div>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}