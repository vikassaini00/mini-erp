// src/app/[preschoolIdentifier]/(admin)/events/[eventId]/registrations/page.tsx

import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import { fetchEventRegistrationsAction } from "@/lib/actions/eventActions";
import EventRegistrationsClient from "./client";

export default async function EventRegistrationsPage(
  props: { params: Promise<{ preschoolIdentifier: string, eventId: string }> }
) {
  const params = await props.params;
  const { preschoolIdentifier, eventId } = params;

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData) redirect('/login');

  const { registrations, eventTitle, error } = await fetchEventRegistrationsAction(layoutData.preschool.id, eventId);

  if (error || !eventTitle) {
    // You could show a more specific error message here
    notFound();
  }

  return (
    <div className="space-y-4">
      <Link href={`/${preschoolIdentifier}/manage-events`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Events List
      </Link>
      <h1 className="text-2xl font-bold md:text-3xl">Registrations for: {eventTitle}</h1>
      <EventRegistrationsClient
        preschoolId={layoutData.preschool.id}
        eventId={eventId}
        initialRegistrations={registrations}
      />
    </div>
  );
}