import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import Image from "next/image";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Child Profile",
};

// ✅ FIX 1: Removed the separate `PageProps` interface and inlined the types
// directly in the function signature, using Promises for consistency.
export default async function ChildProfilePage({
  params: promiseParams,
}: {
  params: Promise<{
    preschoolIdentifier: string;
    childId: string;
  }>;
}) {
  // ✅ Await the promise to get the resolved params object
  const params = await promiseParams;
  const { preschoolIdentifier, childId } = params;

  // Step 1: Get parent + layout context
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  if (!layoutData || layoutData.role !== "parent") {
    return notFound();
  }

  // Step 2: Validate child belongs to this parent
  const child = layoutData.roleSpecificData.childrenInfo?.find(
    (c) => c.student_id === childId
  );

  if (!child) {
    return notFound();
  }

  // Step 3: Fetch detailed profile data for the child
  const supabase = await createClient();
  const { data: childProfile, error } = await supabase
    .from("student")
    .select(
      `
      student_id,
      first_name,
      last_name,
      date_of_birth,
      gender,
      profile_image_url,
      class:class_id(name)
    `
    )
    .eq("student_id", childId)
    .eq("preschool_id", layoutData.preschool.id)
    .single();

  if (!childProfile || error) {
    console.error("Error loading child profile", error);
    return notFound();
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto py-8">
      <Link
        href={`/${preschoolIdentifier}/parent-dashboard`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
      >
        <ChevronLeft className="mr-1 h-4 w-4" />
        Back to Dashboard
      </Link>

      <div>
        <h1 className="text-3xl font-bold">
          {childProfile.first_name} {childProfile.last_name}
        </h1>
        {/* ✅ FIX 3: A more robust way to handle the class name array from Supabase */}
        <p className="text-muted-foreground text-sm">
          Class: {(childProfile.class && childProfile.class.length > 0) ? childProfile.class[0].name : "N/A"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Date of Birth
          </p>
          <p>{new Date(childProfile.date_of_birth).toLocaleDateString()}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">Gender</p>
          <p>{childProfile.gender}</p>
        </div>
      </div>

      {childProfile.profile_image_url && (
        <div>
          <Image
            src={childProfile.profile_image_url}
            alt="Child Profile"
            width={128}
            height={128}
            className="rounded-md object-cover"
            style={{ width: "8rem", height: "8rem" }}
            // ✅ FIX 2: Removed `loading="lazy"` because it contradicts `priority`.
            // `priority` is correct for a main profile image to improve loading performance (LCP).
            priority
            />
        </div>
      )}
    </div>
  );
}