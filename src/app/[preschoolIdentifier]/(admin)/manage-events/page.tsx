//src/app/[preschoolIdentifier]/(admin)/manage-events/page.tsx

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server"; // ✅ 1. Import the Supabase client
import EventManagementClient from "./client";

import { fetchEventsAction } from "@/lib/actions/eventActions";
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';

/**
 * Generates dynamic metadata for the page title.
 */
export async function generateMetadata(props: { params: Promise<{ preschoolIdentifier: string }> }): Promise<Metadata> {
  const params = await props.params;
  // ✅ FIX: Metadata generation also needs to be authenticated to get the preschool name.
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // If there's no user, we can't fetch the data, so provide a default title.
  if (!user) {
    return { title: "Manage Events" };
  }

  // Call the action correctly with both required arguments.
  const layoutData = await getSharedLayoutData(params.preschoolIdentifier);

  // Construct the title based on whether the data could be fetched.
  const title = layoutData ? `Manage Events - ${layoutData.preschool.name}` : "Manage Events";
  return { title };
}

/**
 * This is the Server Component for the Manage Events page.
 * It handles data fetching and authorization before rendering the client component.
 */
export default async function ManageEventsServerPage(
  props: { 
    params: Promise<{ preschoolIdentifier: string }>; 
    searchParams?: Promise<{ page?: string; status?: 'upcoming' | 'past' | 'all' }>; 
  }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { preschoolIdentifier } = params;

  // ✅ FIX Step 2: Get the authenticated user directly in the page component.
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // ✅ FIX Step 3: Call your working action with BOTH required arguments.
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  if (!layoutData) {
    // This means the user is logged in but is not an authorized admin for this school.
    notFound();
  }

  const currentPage = Number(searchParams?.page) || 1;
  const statusFilter = searchParams?.status || 'all';

  // ✅ FIX Step 4: Use the verified preschool ID from `layoutData` for all subsequent queries.
  // The property is `layoutData.preschool.id` based on our `AdminLayoutData` interface.
  const { events, totalCount, error } = await fetchEventsAction({ 
    preschoolId: layoutData.preschool.id, 
    page: currentPage, 
    filterStatus: statusFilter 
  });

  if (error) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold text-destructive">Error Loading Events</h2>
        <p className="text-muted-foreground">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Link href={`/${preschoolIdentifier}/admin-dashboard`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Dashboard
      </Link>
      
      <EventManagementClient
        // ✅ FIX Step 5: Pass the correct property to the client component.
        preschoolId={layoutData.preschool.id}
        preschoolIdentifier={preschoolIdentifier}
        initialEvents={events || []} // Provide fallback empty array
        totalCount={totalCount || 0}
      />
    </div>
  );
}