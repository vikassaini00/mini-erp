import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { CalendarIcon, ChevronLeft } from "lucide-react";

import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "School Events",
};

type EventItem = {
  event_id: string;
  title: string;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  description: string | null;
};

export default async function SchoolEventsPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  // 1. Get layout data and validate parent
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  if (!layoutData || layoutData.role !== "parent") {
    return notFound();
  }

  const preschoolId = layoutData.preschool.id;

  // 2. Fetch public or parent-targeted events
  const supabase = await createClient();

  const { data: events, error } = await supabase
    .from("event")
    .select(
      "event_id, title, event_date, start_time, end_time, location, description"
    )
    .eq("preschool_id", preschoolId)
    .or("is_public.eq.true,target_audience.cs.{parent}")
    .in("status", ["upcoming", "ongoing"])
    .order("event_date", { ascending: true })
    .returns<EventItem[]>();

  if (error) {
    console.error("Error loading events:", error.message);
    return (
      <div className="p-6 text-center text-destructive">
        Failed to load school events.
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 md:px-8 py-6">
      <Link
        href={`/${preschoolIdentifier}/parent-dashboard`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Dashboard
      </Link>

      <div>
        <h1 className="text-3xl font-bold">School Events</h1>
        <p className="text-muted-foreground">
          Stay updated with events and happenings at your child&apos;s
          preschool.
        </p>
      </div>

      {events.length === 0 ? (
        <p className="text-muted-foreground">No upcoming events found.</p>
      ) : (
        <ul className="space-y-4">
          {events.map((event) => (
            <li
              key={event.event_id}
              className="border rounded-xl p-4 shadow-sm hover:shadow-md transition"
            >
              <h2 className="text-xl font-semibold">{event.title}</h2>
              <p className="text-muted-foreground text-sm mb-1">
                <CalendarIcon className="inline mr-1 w-4 h-4" />
                {new Date(event.event_date).toLocaleDateString()}{" "}
                {event.start_time
                  ? `| ${event.start_time} - ${event.end_time ?? ""}`
                  : ""}
              </p>
              {event.location && (
                <p className="text-sm text-muted-foreground">
                  📍 {event.location}
                </p>
              )}
              {event.description && (
                <p className="text-sm mt-2">{event.description}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
