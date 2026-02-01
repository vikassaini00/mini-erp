// src/app/[preschoolIdentifier]/(admin)/events/new/page.tsx

import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import EventForm from "@/components/features/events/EventForm";
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import { createEventAction, fetchEventCategoriesAction } from "@/lib/actions/eventActions";

export default async function NewEventPage(props: { params: Promise<{ preschoolIdentifier: string }> }) {
  const params = await props.params;
  const { preschoolIdentifier } = params;

  // === FIX: Add Authorization ===
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData) {
    redirect('/login');
  }

  const categories = await fetchEventCategoriesAction(layoutData.preschool.id);

  return (
    <div className="space-y-4 max-w-4xl mx-auto py-8">
      {/* === FIX: Correct the link === */}
      <Link
        href={`/${preschoolIdentifier}/manage-events`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Events List
      </Link>
      <h1 className="text-2xl font-bold">Create New Event</h1>
      <EventForm
        preschoolId={layoutData.preschool.id}
        categories={categories}
        formAction={createEventAction}
        submitButtonText="Create Event"
      />
    </div>
  );
}