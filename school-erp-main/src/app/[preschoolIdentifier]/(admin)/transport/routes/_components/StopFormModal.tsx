"use client";

import React, { useTransition, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { createOrUpdateStop } from '@/lib/actions/transportActions';
import type { TransportStop } from '@/lib/types/transportTypes';

// Zod schema for form validation
const formSchema = z.object({
  stop_name: z.string().min(3, "Stop name must be at least 3 characters."),
  pickup_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Use HH:MM format").nullable(),
  drop_time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Use HH:MM format").nullable(),
  monthly_fee: z.coerce.number().min(0, "Fee must be a positive number.").nullable(),
});

type FormValues = z.infer<typeof formSchema>;

interface StopFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: TransportStop | null;
  routeId: string;
}

export function StopFormModal({ isOpen, onClose, initialData, routeId }: StopFormModalProps) {
  const [isPending, startTransition] = useTransition();
  const title = initialData ? "Edit Stop" : "Add New Stop";

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      stop_name: '',
      pickup_time: null,
      drop_time: null,
      monthly_fee: 0,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset(initialData || {
        stop_name: '',
        pickup_time: null,
        drop_time: null,
        monthly_fee: 0,
      });
    }
  }, [initialData, isOpen, form]);

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      const result = await createOrUpdateStop(routeId, { ...values, stop_id: initialData?.stop_id });
      if (result.error) {
        toast.error("Failed to save stop", { description: result.error });
      } else {
        toast.success(`Stop ${initialData ? 'updated' : 'created'} successfully!`);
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
            <FormField control={form.control} name="stop_name" render={({ field }) => (<FormItem><FormLabel>Stop Name / Landmark</FormLabel><FormControl><Input placeholder="e.g., City Park Gate 2" {...field} /></FormControl><FormMessage /></FormItem>)} />
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="pickup_time" render={({ field }) => (<FormItem><FormLabel>Pickup Time (HH:MM)</FormLabel><FormControl><Input placeholder="08:15" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="drop_time" render={({ field }) => (<FormItem><FormLabel>Drop Time (HH:MM)</FormLabel><FormControl><Input placeholder="14:30" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
            </div>
            <FormField control={form.control} name="monthly_fee" render={({ field }) => (<FormItem><FormLabel>Monthly Fee (₹)</FormLabel><FormControl><Input type="number" step="10" placeholder="1500" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
            
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
              <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Stop'}</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}