//src/app/[preschoolIdentifier]/(admin)/admissions/[admissionId]/page.tsx

import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import { fetchAdmissionApplicationDetails, fetchClassesForAdmissionFilter } from "@/lib/actions/admission";
import ManageSingleAdmissionClient from "./client"; // The client component

// Dummy function to get authenticated user ID (replace with your auth logic)
async function getAuthenticatedUserId(): Promise<string | null> {
  // Implement your logic here
  // For example, read from cookies, session, or token
  return "authenticated-user-uuid"; // placeholder
}

export default async function AdmissionDetailPage(
  props: {
    params: Promise<{ preschoolIdentifier: string; admissionId: string }>;
  }
) {
  const params = await props.params;
  const { preschoolIdentifier, admissionId } = params;

  const userId = await getAuthenticatedUserId();
  if (!userId) redirect('/login');

  // Fetch data with required arguments
  const [layoutData, application] = await Promise.all([
    getSharedLayoutData(preschoolIdentifier),
    fetchAdmissionApplicationDetails(preschoolIdentifier, admissionId),
    fetchClassesForAdmissionFilter(preschoolIdentifier),
  ]);

  if (!layoutData || !layoutData.user) redirect('/login');
  if (!application) notFound();

  return (
    <div className="space-y-6 max-w-7xl mx-auto py-8">
      <Link
        href={`/${preschoolIdentifier}/admissions`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
      >
        <ChevronLeft className="mr-2 h-4 w-4" />
        Back to Admissions List
      </Link>

      <ManageSingleAdmissionClient
        preschoolIdentifier={preschoolIdentifier}
        application={application}
        
      />  
    </div>
  );
}
