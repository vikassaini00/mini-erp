"use client";

import React from 'react';
import Link from 'next/link';
import { useActionState } from 'react';
import { format } from 'date-fns';
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronLeft, User, Users2, HeartPulse, Save } from 'lucide-react';
import { toast } from 'sonner';
import { updatePendingApplication } from '@/lib/actions/admission/applications/update';
import type { getPendingApplicationDetails } from '@/lib/actions/admission/applications/pendingApplication';

// A dedicated button to show pending state for the update form
function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
      ) : (
        <><Save className="mr-2 h-4 w-4" /> Save Changes</>
      )}
    </Button>
  );
}
// Re-using your existing button is perfect
import ApproveButton from '../approve-button';

interface ReviewFormProps {
  initialData: NonNullable<Awaited<ReturnType<typeof getPendingApplicationDetails>>>;
  availableClasses: { id: string; name: string }[];
  preschoolId: string;
  preschoolIdentifier: string;
}

export function ReviewApplicationClientForm({ initialData, availableClasses, preschoolId, preschoolIdentifier }: ReviewFormProps) {
  const [updateState, formAction] = useActionState(
    async (
      _prevState: { success: boolean; message: string },
      formData: FormData
    ) => {
      return await updatePendingApplication(initialData.id, formData);
    },
    {
      success: false,
      message: "",
    }
  );

  React.useEffect(() => {
    if (updateState.message) {
      if (updateState.success) toast.success(updateState.message);
      else toast.error(updateState.message);
    }
  }, [updateState]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Link href={`/${preschoolIdentifier}/admissions/applications`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
          <ChevronLeft className="mr-2 h-4 w-4" /> Back to Applications
        </Link>
      </div>

      <form action={formAction}>
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-3xl">Review & Complete Application</CardTitle>
                <CardDescription>
                  Application <span className="font-mono">{initialData.application_number}</span> from {format(new Date(initialData.created_at), 'PPP')}
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <SaveButton />
                <ApproveButton
                  applicationId={initialData.id}
                  preschoolId={preschoolId}
                  preschoolIdentifier={preschoolIdentifier}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Separator />
            
            {/* Student Information Section */}
            <div className="flex items-center gap-3 mt-6 mb-4">
              <User className="h-6 w-6 text-primary" />
              <h3 className="text-xl font-semibold">Student Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div><Label htmlFor="child_first_name">First Name</Label><Input id="child_first_name" name="child_first_name" defaultValue={initialData.child_first_name || ''} /></div>
              <div><Label htmlFor="child_last_name">Last Name</Label><Input id="child_last_name" name="child_last_name" defaultValue={initialData.child_last_name || ''} /></div>
              <div><Label>Date of Birth</Label><Input type="date" name="child_dob" defaultValue={initialData.child_dob || ''} /></div>
              <div>
                <Label htmlFor="target_class_id">Target Class</Label>
                <Select name="target_class_id" defaultValue={initialData.target_class_id || ''}>
                  <SelectTrigger><SelectValue placeholder="Assign a class" /></SelectTrigger>
                  <SelectContent>{availableClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            {/* Parent Information Section */}
            <div className="flex items-center gap-3 mt-6 mb-4">
              <Users2 className="h-6 w-6 text-primary" />
              <h3 className="text-xl font-semibold">Parent / Guardian Information</h3>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Father&apos;s Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div><Label>Full Name</Label><Input name="father_full_name" defaultValue={initialData.father_full_name || ''} /></div>
                <div><Label>Contact</Label><Input name="father_contact_number" defaultValue={initialData.father_contact_number || ''} /></div>
                <div><Label>Email</Label><Input type="email" name="father_email" defaultValue={initialData.father_email || ''} /></div>
              </div>
              <Separator />
              <h4 className="font-semibold">Mother&apos;s Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div><Label>Full Name</Label><Input name="mother_full_name" defaultValue={initialData.mother_full_name || ''} /></div>
                <div><Label>Contact</Label><Input name="mother_contact_number" defaultValue={initialData.mother_contact_number || ''} /></div>
                <div><Label>Email</Label><Input type="email" name="mother_email" defaultValue={initialData.mother_email || ''} /></div>
              </div>
            </div>

            {/* Health Information Section */}
            <div className="flex items-center gap-3 mt-6 mb-4">
              <HeartPulse className="h-6 w-6 text-primary" />
              <h3 className="text-xl font-semibold">Health Information</h3>
            </div>
            <div className="space-y-4">
              <div><Label>Allergies</Label><Input name="allergies" defaultValue={initialData.allergies || ''} /></div>
              <div><Label>Medical Conditions</Label><Input name="medical_conditions" defaultValue={initialData.medical_conditions || ''} /></div>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}