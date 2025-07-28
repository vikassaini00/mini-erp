"use client";

import { useActionState } from "react"; // Recommended to import from 'react-dom'
import { publicRegisterForEventAction } from "@/lib/actions/eventActions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button"; // It's good practice to use a dedicated submit button

// --- TYPE DEFINITIONS ---
// It's best to move these to a central file like `src/lib/types/eventTypes.ts`

// This defines the shape of the event data passed from the server page
interface EventDetails {
  event_id: string;
  title: string;
  description: string;
  registration_deadline: string; // Keep as string, as it comes from the DB
  // Add any other properties your event object has
}

// This defines the shape of the form state for this component


// This defines the props for the entire client page component
interface PublicEventPageProps {
  event: EventDetails | null; // Allow null to handle the "not found" case
  preschoolId: string;
}

// --- END OF TYPE DEFINITIONS ---


export default function PublicEventRegistrationClientPage({ 
  event, 
  preschoolId 
}: PublicEventPageProps) { // <-- The type is applied here
  
  const [state, formAction, isPending] = useActionState(publicRegisterForEventAction, { success: false, message: "" });
  
  // Handle the case where the event data couldn't be fetched
  if (!event) {
    return (
      <Card className="text-center p-8 bg-muted/50">
        <h3 className="text-xl font-semibold text-destructive">Event Not Found</h3>
        <p className="mt-2 text-muted-foreground">The event you are looking for does not exist or is no longer available.</p>
      </Card>
    );
  }

  // Handle the success state after form submission
  if (state.success) {
    return (
      <Card className="text-center p-8 bg-green-50 dark:bg-green-900/20 border-green-200">
        <h3 className="text-2xl font-bold text-green-700">Registration Confirmed!</h3>
        <p className="mt-2 text-green-600">{state.message}</p>
      </Card>
    );
  }

  // Check if registration is closed
  if (new Date(event.registration_deadline) < new Date()) {
    return (
      <Card className="text-center p-8 bg-muted/50">
        <h3 className="text-xl font-semibold">Registration has closed for this event.</h3>
      </Card>
    );
  }

  return (
    <Card className="max-w-lg mx-auto">
      <CardHeader>
        <CardTitle>Register for: {event.title}</CardTitle>
        <CardDescription>{event.description}</CardDescription>
      </CardHeader>
      <form action={formAction}>
        <input type="hidden" name="eventId" value={event.event_id} />
        <input type="hidden" name="preschoolId" value={preschoolId} />
        <CardContent className="space-y-4">
            <div className="space-y-1">
                <Label htmlFor="guestName">Full Name</Label>
                <Input id="guestName" name="guestName" required />
            </div>
            <div className="space-y-1">
                <Label htmlFor="guestEmail">Email Address</Label>
                <Input id="guestEmail" name="guestEmail" type="email" required />
            </div>
            <div className="space-y-1">
                <Label htmlFor="guestPhone">Phone Number</Label>
                <Input id="guestPhone" name="guestPhone" required />
            </div>
             <div className="space-y-1">
                <Label htmlFor="numberOfAttendees">Number of Attendees</Label>
                <Input id="numberOfAttendees" name="numberOfAttendees" type="number" min="1" defaultValue="1" required />
            </div>
             <div className="space-y-1">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea id="notes" name="notes" placeholder="e.g., dietary restrictions, special requests..." />
            </div>
        </CardContent>
        <CardFooter className="flex flex-col items-stretch">
          <SubmitButton pending={isPending}>Confirm Registration</SubmitButton>
          {state.message && !state.success && (
            <p className="text-sm text-destructive text-center mt-4">{state.message}</p>
          )}
        </CardFooter>
      </form>
    </Card>
  );
}