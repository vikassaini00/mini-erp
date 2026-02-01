// CREATE/REPLACE THIS FILE: src/app/[preschoolIdentifier]/(admin)/gatepass/_components/form.tsx

'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { createGatePass } from '@/lib/actions/gate-pass/createGatePass';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { type StudentParentSelectData, type GatePassForAdmin } from '@/lib/types/gatePassTypes';

const clientAdminFormSchema = z.object({
  student_data_json: z.string({ required_error: "Please select a student and parent." }),
  pass_type: z.enum(['gate', 'pickup']),
  purpose: z.string().min(5, 'Please provide a reason.'),
  delegated_to_name: z.string().optional(),
  delegated_to_phone: z.string().optional(),
}).refine(data => {
    if (data.pass_type === 'pickup') {
        return !!data.delegated_to_name && data.delegated_to_name.length > 2 && !!data.delegated_to_phone;
    }
    return true;
}, { message: "Pickup person's name and phone are required.", path: ['delegated_to_name'] });

type ClientAdminFormData = z.infer<typeof clientAdminFormSchema>;

interface AdminGatePassFormProps {
  preschoolId: string;
  studentsWithParents: StudentParentSelectData[];
  onPassCreated: (newPass: GatePassForAdmin) => void;
}

export function AdminGatePassForm({ preschoolId, studentsWithParents, onPassCreated }: AdminGatePassFormProps) {
  const [isPending, startTransition] = useTransition();
  const form = useForm<ClientAdminFormData>({
    resolver: zodResolver(clientAdminFormSchema),
    defaultValues: { pass_type: 'gate', purpose: '' },
  });
  const passType = form.watch('pass_type');

  function onSubmit(values: ClientAdminFormData) {
    startTransition(async () => {
      const selectedStudentData: StudentParentSelectData = JSON.parse(values.student_data_json);
      const result = await createGatePass({
        preschool_id: preschoolId,
        student_id: selectedStudentData.student_id,
        parent_id: selectedStudentData.parent_id,
        parent_name: selectedStudentData.parent_name,
        student_name: selectedStudentData.student_name,
        pass_type: values.pass_type,
        purpose: values.purpose,
        delegated_to_name: values.delegated_to_name,
        delegated_to_phone: values.delegated_to_phone,
      });
      if (result.success && result.data) {
        toast.success('Gate pass created successfully.');
        onPassCreated(result.data as GatePassForAdmin);
        form.reset();
      } else {
        toast.error(result.error || 'Failed to create gate pass.');
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="student_data_json"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Student (and linked Parent)</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl><SelectTrigger><SelectValue placeholder="Select a student..." /></SelectTrigger></FormControl>
                <SelectContent>
                  {studentsWithParents.map(s => (
                    <SelectItem key={`${s.student_id}-${s.parent_id}`} value={JSON.stringify(s)}>
                      {s.student_name} <span className="text-xs text-muted-foreground ml-2">(Parent: {s.parent_name})</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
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
                    <FormLabel className="font-normal">Gate Pass (Early Departure)</FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl><RadioGroupItem value="pickup" /></FormControl>
                    <FormLabel className="font-normal">Pickup Pass (Delegated)</FormLabel>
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
        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? 'Creating Pass...' : 'Create Pass'}
        </Button>
      </form>
    </Form>
  );
}