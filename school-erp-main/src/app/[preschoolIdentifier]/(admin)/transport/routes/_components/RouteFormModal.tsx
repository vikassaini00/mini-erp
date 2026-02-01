"use client";

import React, { useTransition, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { createOrUpdateRoute } from '@/lib/actions/transportActions';
import type { TransportRouteWithDetails } from '@/lib/types/transportTypes';

// Zod schema for form validation
const formSchema = z.object({
  route_name: z.string().min(3, "Route name must be at least 3 characters."),
  vehicle_id: z.string().uuid("Please select a valid vehicle.").nullable(),
  driver_staff_id: z.string().uuid("Please select a valid driver.").nullable(),
  attendant_staff_id: z.string().uuid("Please select a valid attendant.").nullable(),
  is_active: z.boolean(),
});

type FormValues = z.infer<typeof formSchema>;

interface RouteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: TransportRouteWithDetails | null;
  preschoolId: string;
  formData: {
    vehicles: { vehicle_id: string; vehicle_number: string }[];
    staff: { staff_id: string; first_name: string; last_name: string }[];
  };
}

export function RouteFormModal({ isOpen, onClose, initialData, preschoolId, formData }: RouteFormModalProps) {
  const [isPending, startTransition] = useTransition();
  const title = initialData ? "Edit Route" : "Create New Route";

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      route_name: '',
      vehicle_id: null,
      driver_staff_id: null,
      attendant_staff_id: null,
      is_active: true,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset(initialData ? {
        ...initialData,
        vehicle_id: initialData.vehicle?.vehicle_id || null,
        driver_staff_id: initialData.driver?.staff_id || null,
        attendant_staff_id: initialData.attendant?.staff_id || null,
      } : {
        route_name: '',
        vehicle_id: null,
        driver_staff_id: null,
        attendant_staff_id: null,
        is_active: true,
      });
    }
  }, [initialData, isOpen, form]);

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      const result = await createOrUpdateRoute(preschoolId, { ...values, route_id: initialData?.route_id });
      if (result.error) {
        toast.error("Failed to save route", { description: result.error });
      } else {
        toast.success(`Route ${initialData ? 'updated' : 'created'} successfully!`);
        onClose();
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField control={form.control} name="route_name" render={({ field }) => (<FormItem><FormLabel>Route Name</FormLabel><FormControl><Input placeholder="e.g., North City Loop" {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="vehicle_id" render={({ field }) => (<FormItem><FormLabel>Assign Vehicle</FormLabel><Select onValueChange={field.onChange} value={field.value ?? ''}><FormControl><SelectTrigger><SelectValue placeholder="Select a vehicle" /></SelectTrigger></FormControl><SelectContent>{formData.vehicles.map(v => <SelectItem key={v.vehicle_id} value={v.vehicle_id}>{v.vehicle_number}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="driver_staff_id" render={({ field }) => (<FormItem><FormLabel>Assign Driver</FormLabel><Select onValueChange={field.onChange} value={field.value ?? ''}><FormControl><SelectTrigger><SelectValue placeholder="Select a driver" /></SelectTrigger></FormControl><SelectContent>{formData.staff.map(s => <SelectItem key={s.staff_id} value={s.staff_id}>{s.first_name} {s.last_name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="attendant_staff_id" render={({ field }) => (<FormItem><FormLabel>Assign Attendant</FormLabel><Select onValueChange={field.onChange} value={field.value ?? ''}><FormControl><SelectTrigger><SelectValue placeholder="Select an attendant" /></SelectTrigger></FormControl><SelectContent>{formData.staff.map(s => <SelectItem key={s.staff_id} value={s.staff_id}>{s.first_name} {s.last_name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="is_active" render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3"><div className="space-y-0.5"><FormLabel>Route is Active</FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
              <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Route'}</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}