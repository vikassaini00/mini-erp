//src/app/[preschoolIdentifier]/(admin)/admissions/inquiries/_components/inquiries-client.tsx

"use client";

import React, { useTransition, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { format } from "date-fns";

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { CalendarIcon } from 'lucide-react';
import { createOrUpdateInquiry } from '@/lib/actions/admission/applications/inquiryActions';

// Type definitions...
type InquiryWithJoins = Awaited<ReturnType<typeof import('@/lib/actions/admission/applications/inquiryActions').getInquiriesList>>[number];

// Use the same robust schema as the server for consistency
const formSchema = z.object({
  parent_name: z.string().min(3, { message: "Parent name is required." }),
  parent_phone: z.string().min(10, { message: "A valid phone number is required." }),
  parent_email: z.string().email({ message: "Invalid email address." }).optional().or(z.literal('')),
  child_name: z.string().optional(),
  child_dob: z.date().optional().nullable(),
  target_class_id: z.string().uuid().optional().nullable(),
  source: z.string().optional().nullable(),
  status: z.string().min(1, { message: "Status is required." }),
  notes: z.string().optional(),
  next_follow_up_date: z.date().optional().nullable(),
});

type InquiryFormValues = z.infer<typeof formSchema>;

interface InquiryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: InquiryWithJoins | null;
  preschoolId: string;
  availableClasses: { id: string; name: string }[];
}

export function InquiryFormModal({ 
  isOpen, 
  onClose, 
  initialData, 
  preschoolId, 
}: InquiryFormModalProps) {
  const [, startTransition] = useTransition();

  const form = useForm<InquiryFormValues>({
    resolver: zodResolver(formSchema),
    // Provide a default that matches the schema perfectly
    defaultValues: {
      parent_name: '',
      parent_phone: '',
      parent_email: '',
      status: 'New',
      child_name: '',
      child_dob: null,
      target_class_id: null,
      source: 'Walk-in',
      notes: '',
      next_follow_up_date: null,
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        form.reset({
          parent_name: initialData.parent_name,
          parent_phone: initialData.parent_phone,
          parent_email: initialData.parent_email || '',
          status: initialData.status,
          child_name: initialData.child_name || '',
          child_dob: initialData.child_dob ? new Date(initialData.child_dob) : null,
          target_class_id: initialData.target_class_id || null,
          source: initialData.source || null,
          notes: initialData.notes || '',
          next_follow_up_date: initialData.next_follow_up_date ? new Date(initialData.next_follow_up_date) : null,
        });
      } else {
        form.reset({
          parent_name: '',
          parent_phone: '',
          parent_email: '',
          status: 'New',
          child_name: '',
          child_dob: null,
          target_class_id: null,
          source: 'Walk-in',
          notes: '',
          next_follow_up_date: null,
        });
      }
    }
  }, [initialData, isOpen, form]);

  const onSubmit = (values: InquiryFormValues) => {
    startTransition(async () => {
      const payload = { inquiry_id: initialData?.inquiry_id, preschool_id: preschoolId, ...values };
      // This will now pass without error because the payload type matches the action's expected type.
      const result = await createOrUpdateInquiry(payload);
      if (result.error) toast.error('Please correct the form errors.');
      else if (result.serverError) toast.error(`An error occurred: ${result.serverError}`);
      else {
        toast.success(`Inquiry ${initialData ? 'updated' : 'created'} successfully!`);
        onClose();
      }
    });
  };
  
  const title = initialData ? 'Edit Inquiry' : 'Add New Inquiry';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* ... Parent Name, Phone, Email, Child Name ... */}
              <FormField control={form.control} name="child_dob" render={({ field }) => (
                <FormItem className="flex flex-col pt-2">
                  <FormLabel>Child&apos;s Date of Birth (Optional)</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      {/* ✅ FIX: Convert null/falsy to undefined for the 'selected' prop */}
                      <Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )} />
              {/* ... Target Class, Source, Status ... */}
              <FormField control={form.control} name="next_follow_up_date" render={({ field }) => (
                <FormItem className="flex flex-col pt-2">
                  <FormLabel>Next Follow-up Date (Optional)</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      {/* ✅ FIX: Convert null/falsy to undefined for the 'selected' prop */}
                      <Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            {/* ... Notes and Buttons ... */}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}