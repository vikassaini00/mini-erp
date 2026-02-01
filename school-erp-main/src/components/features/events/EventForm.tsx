// src/components/features/events/EventForm.tsx

"use client";

import { useEffect, useMemo, useActionState } from "react";
// === FIX 1: Use the stable `useFormState` from `react-dom` ===
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { type EventFormState } from "@/lib/actions/eventActions";
import { toast } from "sonner";

// The type for a single category, as passed in props
interface EventCategory {
  id: string; // Standardize to `id` for simplicity
  name: string;
}

// The type for the event object prop
// This should align with the data structure you fetch
interface EventDataForForm {
  event_id?: string;
  title?: string;
  description?: string;
  event_date?: string;
  start_time?: string;
  end_time?: string;
  location?: string;
  category_id?: string;
  max_participants?: number;
  registration_required?: boolean;
  registration_deadline?: string;
  status?: string;
}

interface EventFormProps {
  preschoolId: string;
  event?: EventDataForForm | null; // Use our standardized type
  categories: EventCategory[];
  formAction: (prevState: EventFormState, formData: FormData) => Promise<EventFormState>;
  submitButtonText?: string;
}

function SubmitButton({ text }: { text: string }) {
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending}>{pending ? "Saving..." : text}</Button>;
}

export default function EventForm({ preschoolId, event, categories, formAction, submitButtonText = "Create Event" }: EventFormProps) {
  const router = useRouter();
  const initialState: EventFormState = { success: false, message: "", errors: {} };
  const [state, dispatch] = useActionState(formAction, initialState);

  useEffect(() => {
    if (state.success && state.message) {
      toast.success(state.message);
      // A small delay can help the user see the toast before navigation
      setTimeout(() => router.push(`/${preschoolId}/admin/manage-events`), 1000);
    } else if (!state.success && state.message) {
      toast.error(state.message);
    }
  }, [state, router, preschoolId]);

  // useMemo is great for calculating default values once
  const defaultValues = useMemo(() => ({
    title: event?.title || "",
    description: event?.description || "",
    event_date: event?.event_date ? new Date(event.event_date).toISOString().split('T')[0] : "",
    start_time: event?.start_time?.substring(0, 5) || "",
    end_time: event?.end_time?.substring(0, 5) || "",
    location: event?.location || "",
    category_id: event?.category_id || "",
    max_participants: event?.max_participants?.toString() || "",
    registration_required: event?.registration_required || false,
    registration_deadline: event?.registration_deadline ? new Date(event.registration_deadline).toISOString().split('T')[0] : "",
    status: event?.status || "upcoming",
  }), [event]);

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{event ? "Edit Event" : "Create New Event"}</CardTitle>
        <CardDescription>{event ? "Update the details of the event." : "Fill in the details for the new school event."}</CardDescription>
      </CardHeader>
      <form action={dispatch}>
        <CardContent className="space-y-6">
          <input type="hidden" name="preschool_id" value={preschoolId} />
          {event?.event_id && <input type="hidden" name="event_id" value={event.event_id} />}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Event Title</Label>
              <Input id="title" name="title" defaultValue={defaultValues.title} required />
              {state.errors?.title && <p className="text-xs text-red-500 mt-1">{state.errors.title.join(", ")}</p>}
            </div>
            <div>
              <Label htmlFor="category_id">Category</Label>
              <Select name="category_id" defaultValue={defaultValues.category_id}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Null"><em>No Category</em></SelectItem>
                  {/* === FIX 2: Added the unique `key` prop === */}
                  {categories.map(cat => <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" defaultValue={defaultValues.description} rows={4} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="event_date">Event Date</Label>
              <Input id="event_date" name="event_date" type="date" defaultValue={defaultValues.event_date} required />
              {state.errors?.event_date && <p className="text-xs text-red-500 mt-1">{state.errors.event_date.join(", ")}</p>}
            </div>
            <div>
              <Label htmlFor="start_time">Start Time</Label>
              <Input id="start_time" name="start_time" type="time" defaultValue={defaultValues.start_time} />
            </div>
            <div>
              <Label htmlFor="end_time">End Time</Label>
              <Input id="end_time" name="end_time" type="time" defaultValue={defaultValues.end_time} />
            </div>
          </div>

          <div>
            <Label htmlFor="location">Location</Label>
            <Input id="location" name="location" defaultValue={defaultValues.location} />
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="registration_required"
                name="registration_required"
                defaultChecked={defaultValues.registration_required}
              />
              <Label htmlFor="registration_required">Require Registration?</Label>
            </div>
            {/* These fields might only be relevant if registration is required */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="registration_deadline">Registration Deadline</Label>
                <Input
                  id="registration_deadline"
                  name="registration_deadline"
                  type="date"
                  defaultValue={defaultValues.registration_deadline}
                />
              </div>
              <div>
                <Label htmlFor="max_participants">Max Participants</Label>
                <Input
                  id="max_participants"
                  name="max_participants"
                  type="number"
                  placeholder="e.g., 50"
                  defaultValue={defaultValues.max_participants}
                />
              </div>
            </div>
          </div>

        </CardContent>
        <CardFooter className="flex justify-between items-center">
          {/* === FIX 3: Simplified Error Display === */}
          {!state.success && state.message && (
             <p className="text-sm text-red-600">{state.message}</p>
          )}
          <div className="ml-auto">
             <SubmitButton text={submitButtonText} />
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}