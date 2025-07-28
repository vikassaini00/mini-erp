// src/app/events/[preschoolIdentifier]/[eventId]/page.tsx
import { notFound } from "next/navigation";
import { getPreschoolInfoByIdentifier } from "@/lib/actions/preschoolActions";
import { fetchEventForPublicViewAction } from "@/lib/actions/eventActions";
import PublicEventRegistrationClientPage from "./client";
import type { Metadata } from "next";

// Optional: Set metadata
export const metadata: Metadata = {
  title: "Public Event",
};

type Params = Promise<{
  preschoolIdentifier: string;
  eventId: string;
}>;

export default async function PublicEventPage({params,}: { params: Params;}) {
  const { preschoolIdentifier, eventId } = await params;

  const preschool = await getPreschoolInfoByIdentifier(preschoolIdentifier);
  if (!preschool) return notFound();

  const event = await fetchEventForPublicViewAction(preschool.id, eventId);
  if (!event) return notFound();

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4">
      <div className="text-center mb-8">
        <p className="text-primary font-semibold">{preschool.name}</p>
        <h1 className="text-4xl font-bold tracking-tight">{event.title}</h1>
        <p className="text-lg text-muted-foreground mt-2">
          {new Date(event.event_date).toLocaleDateString(undefined, {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      <div className="prose dark:prose-invert max-w-none mx-auto mb-12">
        <p>{event.description}</p>
      </div>

      <PublicEventRegistrationClientPage
        event={event}
        preschoolId={preschool.id}
      />
    </div>
  );
}
