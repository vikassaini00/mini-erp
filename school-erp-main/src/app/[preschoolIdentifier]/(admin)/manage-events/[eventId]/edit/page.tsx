// src/app/[preschoolIdentifier]/(admin)/manage-events/[eventId]/edit/page.tsx

import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import EventForm from "@/components/features/events/EventForm";
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import { fetchEventForEditAction, updateEventAction, fetchEventCategoriesAction } from "@/lib/actions/eventActions";

export default async function EditEventPage(
  props: { params: Promise<{ preschoolIdentifier: string; eventId: string }> }
) {
  const params = await props.params;
  const { preschoolIdentifier, eventId } = params;

  // === FIX: Add Authorization ===
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData) {
    redirect('/login');
  }

  const [eventToEdit, categories] = await Promise.all([
    fetchEventForEditAction(preschoolIdentifier, eventId),
    fetchEventCategoriesAction(preschoolIdentifier)
  ]);

  if (!eventToEdit) {
    notFound();
  }

  return (
    <div className="space-y-4 max-w-4xl mx-auto py-8">
      {/* === FIX: Correct the link === */}
      <Link
        href={`/${preschoolIdentifier}/manage-events`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Events List
      </Link>
      <h1 className="text-2xl font-bold">Edit Event</h1>
      <EventForm
        preschoolId={preschoolIdentifier}
        event={eventToEdit}
        categories={categories}
        formAction={updateEventAction}
        submitButtonText="Update Event"
      />
    </div>
  );
}