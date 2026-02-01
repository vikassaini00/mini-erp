import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { getAdminParentProfileById } from "@/lib/actions/parentActions";
import ParentProfileClientPage from "./client";

/**
 * Server Component for displaying a single parent's profile page in the admin dashboard.
 * It fetches the parent's data and passes it to a client component for display and interaction.
 */
export default async function AdminParentProfileServerPage({
  params,
}: {
  // In Next.js 15+, the `params` prop is a Promise.
  // We type it accordingly to reflect its asynchronous nature.
  params: Promise<{
    preschoolIdentifier: string;
    parentId: string;
  }>;
}) {
  // First, we must await the params object to access its values.
  const resolvedParams = await params;
  const { preschoolIdentifier, parentId } = resolvedParams;

  // Fetch the complete profile data for the specified parent.
  const parentProfileData = await getAdminParentProfileById(preschoolIdentifier, parentId);
  
  // If no data is found for the given ID, render the 404 page.
  if (!parentProfileData) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link 
        // Corrected the link to point to the admin parents list.
        href={`/${preschoolIdentifier}/parents`} 
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> 
        Back to Parents List
      </Link>
      
      {/* 
        Pass the fetched data to the client component.
        The client component will handle the presentation and any interactive elements like modals.
      */}
      <ParentProfileClientPage initialProfileData={parentProfileData} />
    </div>
  );
}