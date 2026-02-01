// In page.tsx

import { notFound } from "next/navigation";
import { fetchPreschoolProfile } from "@/lib/actions/profileActions"; 
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import ProfileClientPage from "./client";

export default async function PreschoolProfilePage({
  params,
}: {
  // Use the Promise type as required by your build environment
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  // We can get the preschool ID from the shared layout data
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData) {
    return notFound();
  }
  const preschoolId = layoutData.preschool.id;

  // FIX: Call the new action to get all the profile details.
  const preschoolProfile = await fetchPreschoolProfile(preschoolId);

  if (!preschoolProfile) {
    return notFound();
  }

  // Pass the full, correct profile object to the client.
  return <ProfileClientPage preschool={preschoolProfile} />;
}