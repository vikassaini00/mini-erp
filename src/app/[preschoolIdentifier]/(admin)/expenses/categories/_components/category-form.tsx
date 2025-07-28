"use client";

import React, { useTransition, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { createOrUpdateExpenseCategory } from '@/lib/actions/expenseActions';
import { type ExpenseCategory, type CategoryFormState } from '@/lib/types/expenseTypes';

// Zod schema for form validation
const formSchema = z.object({
  name: z.string().min(3, { message: 'Category name must be at least 3 characters long.' }),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface CategoryFormProps {
  preschoolId: string;
  initialData: ExpenseCategory | null;
  onCloseAction: () => void;
}

export function CategoryForm({ preschoolId, initialData, onCloseAction }: CategoryFormProps) {
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', description: '' },
  });

  useEffect(() => {
    form.reset({
      name: initialData?.name || '',
      description: initialData?.description || '',
    });
  }, [initialData, form]);

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      const payload = { categoryId: initialData?.category_id, ...values };
      
      const result: CategoryFormState = await createOrUpdateExpenseCategory(preschoolId, payload);
      
      if (result.success) {
        toast.success(result.message);
        onCloseAction();
      } else {
        // This handles both validation errors and server errors
        toast.error(result.message || "An error occurred.");
        
        // ✅ THE FIX IS HERE:
        // Only attempt to set field errors if the `errors` object exists.
        if (result.errors) {
          for (const [fieldName, fieldErrors] of Object.entries(result.errors)) {
            // `fieldErrors` is now guaranteed to be a `string[]` or `undefined`
            form.setError(fieldName as keyof FormValues, {
              type: 'manual',
              message: fieldErrors?.join(', '),
            });
          }
        }
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Category Name</FormLabel><FormControl><Input placeholder="e.g., Office Supplies" {...field} disabled={isPending}/></FormControl><FormMessage /></FormItem> )} />
        <FormField control={form.control} name="description" render={({ field }) => ( <FormItem><FormLabel>Description (Optional)</FormLabel><FormControl><Textarea placeholder="What does this category include?" className="resize-none" {...field} value={field.value ?? ''} disabled={isPending} /></FormControl><FormMessage /></FormItem> )} />
        <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCloseAction} disabled={isPending}>Cancel</Button>
            <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save'}</Button>
        </div>
      </form>
    </Form>
  );
}