"use client";

import React from 'react';
import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { applyForVacancyAction } from '@/lib/actions/recruitment/applyForVacancy';
import { Loader2 } from 'lucide-react';

// This type should match the data shape passed from the server page component
interface PublicVacancyDetails {
  vacancy_id: string;
  preschool_id: string;
  ask_for_experience: boolean | null;
  ask_for_philosophy: boolean | null;
  ask_for_first_aid: boolean | null;
  custom_question_text: string | null;
}

// The initial state for our form action
const initialState: { success: boolean; error?: string } = { success: false, error: undefined };

// A helper component for the submit button to show a loading state
const SubmitButton = ({ pending }: { pending: boolean }) => (
    <Button type="submit" className="w-full text-lg py-6" disabled={pending}>
        {pending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
        {pending ? 'Submitting...' : 'Submit My Application'}
    </Button>
);

export function ApplicationFormClient({ vacancy }: { vacancy: PublicVacancyDetails }) {
  // useActionState connects this form directly to the server action.
  // It manages the pending state and the result (state).
  const [state, formAction, isPending] = useActionState(applyForVacancyAction, initialState);

  // If the submission was successful, show a confirmation message instead of the form.
  if (state.success) {
    return (
        <div className="text-center p-8 bg-green-50 border-2 border-green-200 rounded-lg">
            <h2 className="text-2xl font-bold text-green-800">Application Submitted!</h2>
            <p className="text-green-700 mt-2">
                Thank you for your interest. We have received your application and will be in touch if your qualifications match our needs.
            </p>
        </div>
    );
  }

  return (
    <form action={formAction} className="space-y-8">
        <h2 className="text-2xl font-semibold border-b pb-4 text-gray-800">Apply Now</h2>
        
        {/* Hidden inputs to pass necessary IDs to the server action */}
        <input type="hidden" name="vacancyId" value={vacancy.vacancy_id} />
        <input type="hidden" name="preschoolId" value={vacancy.preschool_id} />

        {/* --- Core Information --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" name="fullName" required placeholder="e.g., Anjali Sharma" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" name="email" type="email" required placeholder="you@example.com" />
            </div>
        </div>
        <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <Input id="phoneNumber" name="phoneNumber" type="tel" required placeholder="e.g., 9876543210" />
        </div>
        
        {/* --- Conditionally Rendered Questions --- */}
        {vacancy.ask_for_experience && (
            <div className="space-y-3 pt-2">
                <Label className="font-semibold">Do you have prior experience in early childhood education?</Label>
                <RadioGroup name="hasExperience" defaultValue="false" className="flex gap-6">
                    <div className="flex items-center space-x-2"><RadioGroupItem value="true" id="exp-yes" /><Label htmlFor="exp-yes">Yes</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="false" id="exp-no" /><Label htmlFor="exp-no">No</Label></div>
                </RadioGroup>
            </div>
        )}
        {vacancy.ask_for_philosophy && (
            <div className="space-y-2 pt-2">
                <Label htmlFor="philosophy" className="font-semibold">Briefly describe your teaching philosophy.</Label>
                <Textarea id="philosophy" name="teachingPhilosophy" rows={4} placeholder="What is your approach to teaching young children?" />
            </div>
        )}
        {vacancy.ask_for_first_aid && (
            <div className="space-y-3 pt-2">
                <Label className="font-semibold">Are you certified in First Aid/CPR?</Label>
                <RadioGroup name="hasFirstAid" defaultValue="false" className="flex gap-6">
                    <div className="flex items-center space-x-2"><RadioGroupItem value="true" id="cpr-yes" /><Label htmlFor="cpr-yes">Yes</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="false" id="cpr-no" /><Label htmlFor="cpr-no">No</Label></div>
                </RadioGroup>
            </div>
        )}
        {vacancy.custom_question_text && (
            <div className="space-y-2 pt-2">
                <Label htmlFor="custom-q" className="font-semibold">{vacancy.custom_question_text}</Label>
                <Input id="custom-q" name="customQuestionAnswer" />
            </div>
        )}

        {/* --- Resume Upload --- */}
        <div className="space-y-2 pt-2">
            <Label htmlFor="resume" className="font-semibold">Upload Resume</Label>
            <Input id="resume" name="resume" type="file" required accept=".pdf,.doc,.docx" className="file:font-semibold file:text-primary" />
            <p className="text-xs text-muted-foreground">PDF or Word document only.</p>
        </div>

        {/* Display any error messages from the server action */}
        {state.error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-md border border-red-200">
                {state.error}
            </p>
        )}

        <SubmitButton pending={isPending} />
    </form>
  );
}