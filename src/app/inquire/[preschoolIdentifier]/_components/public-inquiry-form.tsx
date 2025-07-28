"use client";

import React, { useEffect, useRef, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { submitPublicInquiry } from '@/lib/actions/admission/applications/inquiryActions';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Send } from 'lucide-react';

// A dedicated submit button that shows a loading state
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? (
        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</>
      ) : (
        <><Send className="mr-2 h-4 w-4" /> Submit Inquiry</>
      )}
    </Button>
  );
}

interface PublicInquiryFormProps {
  preschoolId: string;
}

export function PublicInquiryForm({ preschoolId }: PublicInquiryFormProps) {
  const [state, formAction] = useActionState(submitPublicInquiry, {
    success: false,
    message: "",
  });

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    // If the form submission was successful, reset the form fields
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <Card>
      {state.success ? (
        // --- Success Message State ---
        <CardContent className="p-6 text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
            <Send className="h-6 w-6 text-green-600" />
          </div>
          <h3 className="mt-4 text-xl font-semibold">Thank You!</h3>
          <p className="mt-2 text-muted-foreground">{state.message}</p>
        </CardContent>
      ) : (
        // --- Form Input State ---
        <form ref={formRef} action={formAction}>
          <CardContent className="p-6 space-y-4">
            {/* Hidden field to pass the preschoolId */}
            <input type="hidden" name="preschool_id" value={preschoolId} />
            
            <div>
              <Label htmlFor="parent_name">Your Full Name</Label>
              <Input id="parent_name" name="parent_name" placeholder="e.g., Priya Sharma" required />
            </div>
            <div>
              <Label htmlFor="parent_phone">Your Phone Number</Label>
              <Input id="parent_phone" name="parent_phone" type="tel" placeholder="e.g., 9876543210" required />
            </div>
            <div>
              <Label htmlFor="parent_email">Your Email Address</Label>
              <Input id="parent_email" name="parent_email" type="email" placeholder="e.g., priya.sharma@example.com" required />
            </div>
            <div>
              <Label htmlFor="child_name">Child&apos;s Name (Optional)</Label>
              <Input id="child_name" name="child_name" placeholder="e.g., Rohan Sharma" />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            {state.message && !state.success && (
              <p className="text-sm text-destructive">{state.message}</p>
            )}
            <SubmitButton />
          </CardFooter>
        </form>
      )}
    </Card>
  );
}