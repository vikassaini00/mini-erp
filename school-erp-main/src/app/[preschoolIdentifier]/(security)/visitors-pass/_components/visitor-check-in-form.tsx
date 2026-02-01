'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Import the server action and related types
import { checkInVisitor, type CheckInFormData } from '@/lib/actions/gate-pass/visitor-actions';
import type { StaffForSelect } from '@/lib/types/visitorType';

// Define the form's validation schema using Zod.
// This ensures data integrity before it's even sent to the server.
const formSchema = z.object({
  full_name: z.string().min(3, { message: "Full name must be at least 3 characters." }),
  phone_number: z.string().min(10, { message: "A valid 10-digit phone number is required." }),
  company: z.string().optional(),
  purpose_of_visit: z.string().min(5, { message: "Purpose of visit must be at least 5 characters." }),
  person_to_meet_staff_id: z.string().uuid("Invalid staff selection.").optional().nullable(),
  badge_number: z.string().optional(),
});

// Define the props the component expects to receive.
interface VisitorCheckInFormProps {
  preschoolId: string;
  staffList: StaffForSelect[];
  // A callback function to notify the parent component that the form was successful.
  onVisitorCheckedIn: () => void;
}

export function VisitorCheckInForm({
  preschoolId,
  staffList,
  onVisitorCheckedIn,
}: VisitorCheckInFormProps) {
  // `useTransition` is the modern way to handle pending states for server actions.
  const [isPending, startTransition] = useTransition();

  // Initialize react-hook-form with our Zod schema.
  const form = useForm<CheckInFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: '',
      phone_number: '',
      company: '',
      purpose_of_visit: '',
      person_to_meet_staff_id: null,
      badge_number: '',
    },
  });

  // This function is called when the form is submitted with valid data.
  function onSubmit(values: CheckInFormData) {
    // `startTransition` marks the submission as a pending state update.
    startTransition(async () => {
      const result = await checkInVisitor(preschoolId, values);

      if (result.success) {
        toast.success("Visitor checked in successfully.");
        onVisitorCheckedIn(); // Call the parent's function to close the dialog.
        form.reset(); // Reset the form fields for the next check-in.
      } else {
        toast.error("Check-in Failed", { description: result.error });
      }
    });
  }

  return (
    // The Form component from shadcn/ui provides context for react-hook-form.
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="full_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Jane Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone_number"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 555-123-4567" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="purpose_of_visit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Purpose of Visit</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Delivery, Parent Meeting" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="person_to_meet_staff_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Person to Meet (Optional)</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value ?? undefined}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a staff member" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {staffList.map(staff => (
                    <SelectItem key={staff.staff_id} value={staff.staff_id}>
                      {staff.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* Add other optional fields like company or badge number if needed */}
        
        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? "Checking in..." : "Check In Visitor"}
        </Button>
      </form>
    </Form>
  );
}