"use client";

import React, { useTransition, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { createOrUpdateLeaveType } from "@/lib/actions/staff/leave"; // Make sure you created this action
import { type LeaveType } from "@/lib/types/hrTypes";

const formSchema = z.object({
  name: z.string().min(3, "Name is required."),
  default_days_allocated: z.coerce.number().int().min(0, "Must be a positive number."),
});

type FormValues = z.infer<typeof formSchema>;

interface LeaveTypeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: LeaveType | null;
  preschoolId: string;
}

export function LeaveTypeFormModal({ isOpen, onClose, initialData, preschoolId }: LeaveTypeFormModalProps) {
  const [isPending, startTransition] = useTransition();
  const title = initialData ? "Edit Leave Type" : "Add New Leave Type";

  const form = useForm<FormValues>({ resolver: zodResolver(formSchema) });

  useEffect(() => {
    if (isOpen) {
      form.reset(initialData || { name: "", default_days_allocated: 0 });
    }
  }, [initialData, isOpen, form]);

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      const result = await createOrUpdateLeaveType(preschoolId, { ...values, id: initialData?.id });
      if (result.success) {
        toast.success(`Leave type ${initialData ? 'updated' : 'created'}.`);
        onClose();
      } else {
        toast.error("Operation failed.");
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Leave Type Name</FormLabel><FormControl><Input placeholder="e.g., Sick Leave" {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="default_days_allocated" render={({ field }) => (<FormItem><FormLabel>Annual Allocation (Days)</FormLabel><FormControl><Input type="number" placeholder="12" {...field} /></FormControl><FormMessage /></FormItem>)} />
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
              <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save'}</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}