"use client";

import React, { useTransition, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { createOrUpdateMaintenanceLog } from "@/lib/actions/transport/maintenance";
import { type VehicleMaintenance } from "@/lib/types/transportTypes";

const formSchema = z.object({
  service_date: z.date({ required_error: "Service date is required." }),
  description: z.string().min(3, "A brief description is required."),
  cost: z.coerce.number().min(0).optional().nullable(),
  next_service_due_date: z.date().optional().nullable(),
});

type FormValues = z.infer<typeof formSchema>;

interface MaintenanceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: VehicleMaintenance | null;
  vehicleId: string;
}

export function MaintenanceFormModal({ isOpen, onClose, initialData, vehicleId }: MaintenanceFormModalProps) {
  const [isPending, startTransition] = useTransition();
  const title = initialData ? "Edit Maintenance Log" : "Add New Service Log";

  const form = useForm<FormValues>({ resolver: zodResolver(formSchema) });

  useEffect(() => {
    if (isOpen) {
      form.reset(initialData ? {
        ...initialData,
        service_date: new Date(initialData.service_date),
        next_service_due_date: initialData.next_service_due_date ? new Date(initialData.next_service_due_date) : null,
      } : { description: "", cost: 0 });
    }
  }, [initialData, isOpen, form]);

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      const result = await createOrUpdateMaintenanceLog(vehicleId, { ...values, maintenance_id: initialData?.maintenance_id });
      if (result.error) {
        toast.error("Failed to save log", { description: result.error });
      } else {
        toast.success(`Log ${initialData ? 'updated' : 'added'} successfully!`);
        onClose();
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <FormField control={form.control} name="service_date" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Service Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Service Description</FormLabel><FormControl><Textarea placeholder="e.g., Routine oil change and tire rotation." {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="cost" render={({ field }) => (<FormItem><FormLabel>Cost (₹)</FormLabel><FormControl><Input type="number" step="10" placeholder="2500" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="next_service_due_date" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Next Service Due (Optional)</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP") : <span>Set a reminder date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage /></FormItem>)} />
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
              <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Log'}</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
