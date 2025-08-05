// REPLACE THIS FILE: src/components/gatepass/GatePassForm.tsx

'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTransition, useEffect } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { createGatePass } from '@/lib/actions/gate-pass/createGatePass';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { type StudentParentSelectData, type GatePassForParent } from '@/lib/types/gatePassTypes';

const clientFormSchema = z.object({
  student_id: z.string({ required_error: "Please select a student." }).uuid(),
  pass_type: z.enum(['gate', 'pickup']),
  purpose: z.string().min(5, 'Please provide a reason (min. 5 characters).'),
  delegated_to_name: z.string().optional(),
  delegated_to_phone: z.string().optional(),
}).refine(data => {
    if (data.pass_type === 'pickup') {
        return !!data.delegated_to_name && data.delegated_to_name.length > 2 && !!data.delegated_to_phone;
    }
    return true;
}, {
    message: "Pickup person's name and phone are required.",
    path: ['delegated_to_name'],
});

type ClientFormData = z.infer<typeof clientFormSchema>;

interface GatePassFormProps {
  preschoolId: string;
  students: StudentParentSelectData[];
  onPassCreated: (newPass?: GatePassForParent) => void;
}

export function GatePassForm({ preschoolId, students, onPassCreated }: GatePassFormProps) {
  const [isPending, startTransition] = useTransition();

  const form = useForm<ClientFormData>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: { pass_type: 'gate', purpose: '' },
  });

  // ✅ NEW LOGIC: Automatically select the student if there is only one.
  useEffect(() => {
    if (students.length === 1) {
      // Programmatically set the value in the form state.
      // The third argument is important to trigger validation on this field.
      form.setValue('student_id', students[0].student_id, { shouldValidate: true });
    }
  }, [students, form]); // Rerun this effect if the students list or form instance changes.

  const passType = form.watch('pass_type');

  function onSubmit(values: ClientFormData) {
    startTransition(async () => {
      const selectedStudent = students.find(s => s.student_id === values.student_id);
      if (!selectedStudent) {
        toast.error("An error occurred. Please refresh and try again.");
        return;
      }
      
      const result = await createGatePass({
        preschool_id: preschoolId,
        student_id: values.student_id,
        parent_id: selectedStudent.parent_id,
        parent_name: selectedStudent.parent_name,
        student_name: selectedStudent.student_name,
        pass_type: values.pass_type,
        purpose: values.purpose,
        delegated_to_name: values.delegated_to_name,
        delegated_to_phone: values.delegated_to_phone,
      });

      if (result.success && result.data) {
        toast.success('Gate pass request submitted!');
        onPassCreated(result.data as GatePassForParent);
        form.reset();
      } else {
        toast.error(result.error || 'Failed to create gate pass.');
      }
    });
  }
  
  const hasStudents = students.length > 0;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="student_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>My Child</FormLabel>
              {/* ✅ NEW LOGIC: Conditionally render the input based on student count */}
              {students.length === 1 ? (
                // If there's one student, show their name as static text.
                <div className="p-3 border rounded-md bg-muted text-sm font-medium">
                  {students[0].student_name}
                </div>
              ) : (
                // Otherwise, show the dropdown for selection.
                <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!hasStudents}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select a child" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {students.map(s => <SelectItem key={s.student_id} value={s.student_id}>{s.student_name}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
              {!hasStudents && <p className="text-xs text-muted-foreground">No enrolled children found for your profile.</p>}
              <FormMessage />
            </FormItem>
          )}
        />

        {/* The rest of the form remains the same */}
        <FormField
          control={form.control}
          name="pass_type"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Pass Type</FormLabel>
              <FormControl>
                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl><RadioGroupItem value="gate" /></FormControl>
                    <FormLabel className="font-normal">Gate Pass (I am picking up)</FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl><RadioGroupItem value="pickup" /></FormControl>
                    <FormLabel className="font-normal">Pickup Pass (Someone else is picking up)</FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="purpose"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Purpose / Reason</FormLabel>
              <FormControl><Textarea placeholder="e.g., Doctor's appointment" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {passType === 'pickup' && (
          <div className="space-y-4 p-4 border bg-slate-50 rounded-lg">
             <FormField
              control={form.control}
              name="delegated_to_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pickup Person's Full Name</FormLabel>
                  <FormControl><Input placeholder="Jane Doe" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="delegated_to_phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pickup Person's Phone Number</FormLabel>
                  <FormControl><Input placeholder="123-456-7890" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        <Button type="submit" disabled={isPending || !hasStudents} className="w-full">
          {isPending ? 'Submitting Request...' : 'Submit Request'}
        </Button>
      </form>
    </Form>
  );
}