"use client";

import { useActionState, useEffect } from "react";
import { applyForAdmissionAction } from "@/lib/actions/publicAdmissionActions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { SubmitButton } from "@/components/ui/submit-button"; // Use a dedicated submit button

type Props = {
  preschoolId: string;
  preschoolName: string;
};

// Define the shape of the state object returned by your server action
type AdmissionFormState = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>; // For field-specific validation errors
};

export default function PublicApplyPageClient({ preschoolId, preschoolName }: Props) {
  // 1. Set up the initial state and useActionState hook.
  const initialState: AdmissionFormState = { success: false, message: "" };
  const [state, formAction, isPending] = useActionState(applyForAdmissionAction, initialState);

  // 2. Use useEffect to handle side effects like toasts or redirects.
  useEffect(() => {
    // Check the `success` property from the state
    if (state.success) {
      toast.success(state.message || "Application submitted successfully!");
      // Optionally redirect here or clear the form if needed.
      // e.g., router.push('/thank-you');
    } else if (state.message) {
      // Check for a general error message from the server
      toast.error("Submission Failed", { description: state.message });
    }
  }, [state]);

  return (
    <div className="w-full max-w-3xl bg-white shadow-xl rounded-2xl p-8 mt-10 mb-20">
      <h1 className="text-2xl font-bold mb-6 text-center">Apply to {preschoolName}</h1>
      
      {/* 3. Use the `formAction` directly in the form's `action` prop. */}
      {/* This eliminates the need for onSubmit and manual state management. */}
      <form action={formAction} className="space-y-6">
        {/* Pass the preschoolId as a hidden input so it's part of the form data */}
        <input type="hidden" name="preschoolId" value={preschoolId} />

        <div>
          <Label htmlFor="studentName">Student Name</Label>
          <Input id="studentName" name="studentName" required />
          {/* Display field-specific errors from the `errors` object */}
          {state.errors?.studentName && <p className="text-sm text-destructive mt-1">{state.errors.studentName[0]}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="studentDob">Date of Birth</Label>
            <Input id="studentDob" type="date" name="studentDob" required />
            {state.errors?.studentDob && <p className="text-sm text-destructive mt-1">{state.errors.studentDob[0]}</p>}
          </div>
          <div>
            <Label htmlFor="gender">Gender</Label>
            <Input id="gender" name="gender" placeholder="Male / Female / Other" required />
            {state.errors?.gender && <p className="text-sm text-destructive mt-1">{state.errors.gender[0]}</p>}
          </div>
        </div>
        
        {/* ... repeat for all other form fields ... */}
        <div><Label htmlFor="address">Address</Label><Textarea id="address" name="address" required /></div>
        <div><Label htmlFor="spokenLanguages">Spoken Languages</Label><Input id="spokenLanguages" name="spokenLanguages" placeholder="English, Hindi, etc." /></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label htmlFor="parentName">Parent Name</Label><Input id="parentName" name="parentName" required /></div>
          <div><Label htmlFor="parentProfession">Parent Profession</Label><Input id="parentProfession" name="parentProfession" /></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><Label htmlFor="parentEmail">Email</Label><Input id="parentEmail" type="email" name="parentEmail" required /></div>
          <div><Label htmlFor="parentPhone">Phone</Label><Input id="parentPhone" type="tel" name="parentPhone" required /></div>
        </div>
        <div><Label htmlFor="notes">Additional Notes</Label><Textarea id="notes" name="notes" placeholder="Any medical, transport or schedule notes" /></div>
        
        {/* 4. Use a dedicated SubmitButton that uses the `isPending` state. */}
        <SubmitButton pending={isPending} className="w-full mt-4">Submit Application</SubmitButton>
      </form>
    </div>
  );
}