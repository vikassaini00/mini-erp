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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { createOrUpdateDocument } from "@/lib/actions/transport/documents";
import { type VehicleDocument } from "@/lib/types/transportTypes";

const formSchema = z.object({
  doc_name: z.string().min(3, "Document name is required."),
  expiry_date: z.date({ required_error: "Expiry date is required." }),
  file_url: z.string().url("Must be a valid URL.").optional().nullable(),
});

type FormValues = z.infer<typeof formSchema>;

interface DocumentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: VehicleDocument | null;
  vehicleId: string;
}

export function DocumentFormModal({ isOpen, onClose, initialData, vehicleId }: DocumentFormModalProps) {
  const [isPending, startTransition] = useTransition();
  const title = initialData ? "Edit Document" : "Add New Document";

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { doc_name: "", file_url: "" },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset(initialData ? { ...initialData, expiry_date: new Date(initialData.expiry_date) } : { doc_name: "", expiry_date: undefined, file_url: "" });
    }
  }, [initialData, isOpen, form]);

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      const result = await createOrUpdateDocument(vehicleId, { ...values, doc_id: initialData?.doc_id });
      if (result.error) {
        toast.error("Failed to save document", { description: result.error });
      } else {
        toast.success(`Document ${initialData ? 'updated' : 'added'} successfully!`);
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
            <FormField control={form.control} name="doc_name" render={({ field }) => (<FormItem><FormLabel>Document Name</FormLabel><FormControl><Input placeholder="e.g., Vehicle Insurance" {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="expiry_date" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Expiry Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="file_url" render={({ field }) => (<FormItem><FormLabel>Document URL (Optional)</FormLabel><FormControl><Input placeholder="Link to scanned document..." {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
              <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Document'}</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}