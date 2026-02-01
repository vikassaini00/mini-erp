"use client";

import React, { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { submitLeaveApplication } from '@/lib/actions/staff/leave';
import { type LeaveType } from '@/lib/types/hrTypes';

const formSchema = z.object({
  leave_type_id: z.string().min(1, "Please select a leave type."),
  start_date: z.date({ required_error: "Start date is required." }),
  end_date: z.date({ required_error: "End date is required." }),
  reason: z.string().optional(),
}).refine(data => data.end_date >= data.start_date, {
  message: "End date cannot be before start date.",
  path: ["end_date"],
});

type FormValues = z.infer<typeof formSchema>;

interface LeaveApplicationFormProps {
  staffId: string;
  availableLeaveTypes: LeaveType[];
  // ✅ FIX 1: Use a colon (:) instead of an equals sign (=).
  preschoolId: string;
}

export function LeaveApplicationForm({ 
  staffId, 
  availableLeaveTypes, 
  // ✅ FIX 2: Destructure `preschoolId` from the component's props.
  preschoolId 
}: LeaveApplicationFormProps) {
  const [isPending, startTransition] = useTransition();
  const form = useForm<FormValues>({ resolver: zodResolver(formSchema) });

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      // The action expects leave_type_id as a number, so we parse it.
      const payload = { ...values, leave_type_id: parseInt(values.leave_type_id, 10) };
      
      // ✅ FIX 3: `preschoolId` is now available to be passed to the server action.
      const result = await submitLeaveApplication(preschoolId, staffId, payload);
      
      if (result.success) {
        toast.success("Leave application submitted successfully!");
        form.reset();
      } else {
        toast.error("Submission failed.", { description: result.message });
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="leave_type_id" render={({ field }) => (<FormItem><FormLabel>Leave Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a leave type..." /></SelectTrigger></FormControl><SelectContent>{availableLeaveTypes.map(type => <SelectItem key={type.id} value={type.id.toString()}>{type.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
        <FormField control={form.control} name="start_date" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Start Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className={cn(!field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage /></FormItem>)} />
        <FormField control={form.control} name="end_date" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>End Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className={cn(!field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage /></FormItem>)} />
        <FormField control={form.control} name="reason" render={({ field }) => (<FormItem><FormLabel>Reason (Optional)</FormLabel><FormControl><Textarea placeholder="Provide a brief reason for your leave..." {...field} /></FormControl><FormMessage /></FormItem>)} />
        <Button type="submit" disabled={isPending} className="w-full">{isPending ? "Submitting..." : "Submit Application"}</Button>
      </form>
    </Form>
  );
}