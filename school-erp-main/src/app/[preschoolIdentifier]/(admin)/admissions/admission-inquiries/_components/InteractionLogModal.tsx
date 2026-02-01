"use client";

import React, { useTransition, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { logInquiryInteraction } from '@/lib/actions/admission/applications/inquiryActions';

// Type definitions to pass props
type Inquiry = { inquiry_id: string; preschool_id: string; };
interface InteractionLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  inquiry: Inquiry | null;
  staffId: string; // The currently logged-in admin's staff ID
}

// Client-side schema to match the server action
const interactionSchema = z.object({
  notes: z.string().min(5, "Please provide a summary of the interaction."),
  next_follow_up_date: z.date().optional().nullable(),
  new_status: z.string().min(1, "Please select a new status."),
  interaction_type: z.string().min(1, "Please select an interaction type."),
});

export function InteractionLogModal({ isOpen, onClose, inquiry, staffId }: InteractionLogModalProps) {
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof interactionSchema>>({
    resolver: zodResolver(interactionSchema),
    defaultValues: { notes: '', next_follow_up_date: null, new_status: 'Contacted', interaction_type: 'Phone Call' },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({ notes: '', next_follow_up_date: null, new_status: 'Contacted', interaction_type: 'Phone Call' });
    }
  }, [isOpen, form]);

  const onSubmit = (values: z.infer<typeof interactionSchema>) => {
    if (!inquiry || !staffId) return;
    
    startTransition(async () => {
      const payload = { ...values, inquiry_id: inquiry.inquiry_id, staff_id: staffId };
      const result = await logInquiryInteraction(payload);

      if (result.serverError) {
        toast.error("Failed to log interaction", { description: result.serverError });
      } else {
        toast.success("Interaction logged successfully!");
        onClose();
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>Log Interaction</DialogTitle></DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* NEW FIELD: Interaction Type */}
            <FormField control={form.control} name="interaction_type" render={({ field }) => (
                <FormItem><FormLabel>Interaction Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                        <SelectContent>
                            <SelectItem value="Phone Call">Phone Call</SelectItem>
                            <SelectItem value="Email Sent">Email Sent</SelectItem>
                            <SelectItem value="Campus Tour">Campus Tour</SelectItem>
                            <SelectItem value="Meeting">Meeting</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                    </Select>
                <FormMessage />
                </FormItem>
            )}/>

            <FormField control={form.control} name="notes" render={({ field }) => (
              <FormItem><FormLabel>Notes</FormLabel><FormControl><Textarea placeholder="Called parent, discussed fee structure. They will call back tomorrow..." {...field} /></FormControl><FormMessage /></FormItem>
            )}/>
            
            <FormField control={form.control} name="new_status" render={({ field }) => (
                <FormItem><FormLabel>Update Status To</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                        <SelectContent>
                            <SelectItem value="Contacted">Contacted</SelectItem>
                            <SelectItem value="Follow-up">Follow-up</SelectItem>
                            <SelectItem value="Tour Scheduled">Tour Scheduled</SelectItem>
                            <SelectItem value="Dropped">Dropped</SelectItem>
                        </SelectContent>
                    </Select>
                <FormMessage />
                </FormItem>
            )}/>

            <FormField control={form.control} name="next_follow_up_date" render={({ field }) => (
              <FormItem className="flex flex-col"><FormLabel>Next Follow-up Date (Optional)</FormLabel><Popover><PopoverTrigger asChild><FormControl>
                <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                  {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                </Button>
              </FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage />
              </FormItem>
            )}/>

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