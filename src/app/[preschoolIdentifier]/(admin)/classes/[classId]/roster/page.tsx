import ManageClassRosterClientPage from "./client";
import {
  fetchClassRosterAndUnassignedStudentsAction,
  fetchClassDetailsForRosterPageAction,
} from "@/lib/actions/classRosterActions";
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import { getPreschoolDetailsByIdentifier } from "@/lib/actions/adminDashboardActions";
import { getSupabaseServerClientWithSession } from "@/lib/supabase/session";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface RosterPageProps {
  params: Promise<{
    preschoolIdentifier: string;
    classId: string;
  }>;
}

export async function generateMetadata(props: RosterPageProps): Promise<Metadata> {
  const params = await props.params;
  const preschool = await getPreschoolDetailsByIdentifier(params.preschoolIdentifier);
  if (!preschool) return { title: "Manage Class Roster" };

  const classDetails = await fetchClassDetailsForRosterPageAction(preschool.id, params.classId);
  return {
    title: classDetails
      ? `Roster: ${classDetails.name} - ${preschool.name}`
      : "Manage Class Roster",
  };
}

export default async function ManageClassRosterServerPage({ params }: RosterPageProps) {
  const { preschoolIdentifier, classId } = await params;

  // Step 1: Auth check
  const { user } = await getSupabaseServerClientWithSession();
  if (!user) redirect("/login");

  // Step 2: Resolve UUID
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData) {
    return (
      <div className="p-6 text-center text-red-600">
        You are not authorized to access this page.
      </div>
    );
  }

  const preschoolUUID = layoutData.preschool.id;

  // Step 3: Fetch class data
  const [classDetails, rosterData] = await Promise.all([
    fetchClassDetailsForRosterPageAction(preschoolUUID, classId),
    fetchClassRosterAndUnassignedStudentsAction(preschoolUUID, classId),
  ]);

  if (!classDetails) {
    return (
      <div className="p-6 space-y-4">
        <Link
          href={`/${preschoolIdentifier}/classes`}
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
        >
          <ChevronLeft className="mr-1 h-4 w-4" /> Back to Classes
        </Link>
        <h1 className="text-2xl font-semibold text-destructive">Error: Class Not Found</h1>
        <p>
          The specified class (ID: {classId}) could not be found for {layoutData.preschool.name}. It might be inactive or deleted.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      
      <ManageClassRosterClientPage
        preschoolId={preschoolUUID}
        classId={classId}
        classNameFromProps={classDetails.name}
        initialRoster={rosterData.roster || []}
        initialUnassignedStudents={rosterData.unassignedStudents || []}
        fetchError={rosterData.error}
      />
    </div>
  );
}
