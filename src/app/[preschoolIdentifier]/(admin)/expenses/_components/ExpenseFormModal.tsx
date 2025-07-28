"use client";

import React, { useTransition, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { createOrUpdateExpense } from "@/lib/actions/expenseActions";
import { type ExpenseWithCategory, type ExpenseCategory } from "@/lib/types/expenseTypes";

const formSchema = z.object({
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0."),
  description: z.string().min(3, "Description is required."),
  expense_date: z.date({ required_error: "Expense date is required." }),
  category_id: z.string().uuid("Please select a category."),
  payment_mode: z.string().min(3, "Please select a payment mode."),
  vendor_name: z.string().optional().nullable(),
  invoice_url: z.string().url("Please enter a valid URL.").optional().nullable().or(z.literal('')),
});

type FormValues = z.infer<typeof formSchema>;

interface ExpenseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: ExpenseWithCategory | null;
  preschoolId: string;
  staffId: string;
  categories: ExpenseCategory[];
}

export function ExpenseFormModal({ isOpen, onClose, initialData, preschoolId, staffId, categories }: ExpenseFormModalProps) {
  const [isPending, startTransition] = useTransition();
  const title = initialData ? "Edit Expense" : "Add New Expense";

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { amount: 0, description: "", category_id: "", payment_mode: "Cash", vendor_name: "", invoice_url: "" },
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        form.reset({
          amount: initialData.amount,
          description: initialData.description,
          expense_date: new Date(initialData.expense_date),
          category_id: initialData.category_id,
          payment_mode: initialData.payment_mode,
          vendor_name: initialData.vendor_name || "",
          invoice_url: initialData.invoice_url || "",
        });
      } else {
        form.reset({ amount: 0, description: "", expense_date: new Date(), category_id: "", payment_mode: "Cash", vendor_name: "", invoice_url: "" });
      }
    }
  }, [initialData, isOpen, form]);

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      const result = await createOrUpdateExpense(preschoolId, staffId, {
        ...values,
        expenseId: initialData?.expense_id,
      });

      // ✅ THE FIX IS HERE:
      // Use a type guard. Check the `success` property first.
      if (result.success) {
        toast.success(`Expense ${initialData ? "updated" : "saved"} successfully!`);
        onClose();
      } else {
        // Inside this `else` block, TypeScript KNOWS that `result.error` exists.
        toast.error("Failed to save expense", { 
          description: result.error || "An unknown error occurred." 
        });
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <FormField control={form.control} name="description" render={({ field }) => ( <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="e.g., Office supplies for Q3" {...field} /></FormControl><FormMessage /></FormItem> )} />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField control={form.control} name="amount" render={({ field }) => ( <FormItem><FormLabel>Amount</FormLabel><FormControl><Input type="number" step="0.01" placeholder="e.g., 50.25" {...field} /></FormControl><FormMessage /></FormItem> )} />
              <FormField control={form.control} name="expense_date" render={({ field }) => ( <FormItem className="flex flex-col"><FormLabel className="mb-1">Expense Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? (format(field.value, "PPP")) : (<span>Pick a date</span>)}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage /></FormItem> )} />
            </div>
            <FormField control={form.control} name="category_id" render={({ field }) => ( <FormItem><FormLabel>Category</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger></FormControl><SelectContent>{categories?.map((category) => (<SelectItem key={category.category_id} value={category.category_id}>{category.name}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem> )} />
            <FormField control={form.control} name="payment_mode" render={({ field }) => ( <FormItem><FormLabel>Payment Mode</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a payment mode" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Cash">Cash</SelectItem><SelectItem value="Card">Card</SelectItem><SelectItem value="UPI">UPI</SelectItem><SelectItem value="Bank Transfer">Bank Transfer</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
            <FormField control={form.control} name="vendor_name" render={({ field }) => (<FormItem><FormLabel>Vendor (Optional)</FormLabel><FormControl><Input placeholder="e.g., Staples" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="invoice_url" render={({ field }) => (<FormItem><FormLabel>Invoice URL (Optional)</FormLabel><FormControl><Input type="url" placeholder="https://example.com/invoice.pdf" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
              <Button type="submit" disabled={isPending}>{isPending ? "Saving..." : (initialData ? "Save Changes" : "Create Expense")}</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}