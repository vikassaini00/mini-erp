// src/app/[preschoolIdentifier]/(admin)/admissions/page.tsx

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ManageAdmissionsClientPage from "./client";
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import { fetchAdmissionsList, fetchClassesForAdmissionFilter } from "@/lib/actions/admission";
import type { PendingApplicationItem } from "@/lib/types/admissionTypes";

export const metadata: Metadata = {
  title: "Manage Admissions",
};

// This server action fetches ONLY the pending applications from the 'applications' table.
// It's good practice to keep this in its own file (e.g., in `lib/actions/admission`),
// but keeping it here also works for a page-specific function.
async function fetchPendingApplications(preschoolId: string): Promise<PendingApplicationItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('applications')
    .select('id, child_first_name, child_last_name, father_full_name, mother_full_name, created_at')
    .eq('preschool_id', preschoolId)
    .eq('status', 'Pending')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching pending applications:", error);
    return []; // Return an empty array on error to prevent crashing the page
  }
  
  // Map the raw data to the specific type the client component expects
  return data.map(app => ({
    id: app.id,
    student_name_guess: `${app.child_first_name} ${app.child_last_name}`,
    parent_name_guess: app.father_full_name || app.mother_full_name || 'N/A',
    application_date: app.created_at,
  }));
}

export default async function ManageAdmissionsServerPage(
  props: {
    params: Promise<{ preschoolIdentifier: string }>;
    searchParams?: Promise<{ query?: string; status?: string; class?: string; page?: string; }>;
  }
) {
  const searchParams = await props.searchParams;
  // Destructure the identifier from params. No `await` is needed here.
  const { preschoolIdentifier } = await props.params;


  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login'); 
  }

  // ✅ FIX: Call getSharedLayoutData with the correct variable name 'preschoolIdentifier'.
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  if (!layoutData) {
    // This handles cases where the user is not an authorized admin for this school.
    notFound(); 
  }

  // Use the verified UUID from the layout data for all subsequent queries.
  // This is safer than using the param directly.
  const actualPreschoolUUID = layoutData.preschool.id;

  // Run all data fetching in parallel for maximum efficiency
  const [
    admissionsResult, 
    classes,
    pendingApplications
  ] = await Promise.all([
    fetchAdmissionsList({
      preschoolId: actualPreschoolUUID,
      query: searchParams?.query,
      status: searchParams?.status,
      targetClassId: searchParams?.class,
      page: Number(searchParams?.page) || 1,
    }),
    fetchClassesForAdmissionFilter(actualPreschoolUUID),
    fetchPendingApplications(actualPreschoolUUID)
  ]);

  // ✅ IMPROVEMENT: Add a more robust check in case the action itself returns null.
  if (!admissionsResult || admissionsResult.error) {
    return (
        <div className="p-8 text-center">
            <h2 className="text-xl font-semibold text-destructive">Error Loading Applications</h2>
            <p className="text-muted-foreground">{admissionsResult?.error || "An unknown error occurred."}</p>
        </div>
    );
  }

  // Pass the initial data fetched on the server to the client component for rendering.
  return (
    <ManageAdmissionsClientPage
      preschoolIdentifier={preschoolIdentifier}
      initialApplications={admissionsResult.applications}
      availableClasses={classes || []} // Provide fallback empty array
      totalCount={admissionsResult.totalCount}
      initialPendingApplications={pendingApplications || []} // Provide fallback empty array
    />
  );
}