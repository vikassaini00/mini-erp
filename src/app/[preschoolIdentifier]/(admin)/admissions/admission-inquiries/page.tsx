import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { getInquiriesList } from "@/lib/actions/admission/applications/inquiryActions";
import { InquiriesClient } from "./_components/inquiries-client";
import { createClient } from "@/lib/supabase/server";

// This helper is good practice for fetching page-specific data
async function getPageData(preschoolId: string) {
  const supabase = await createClient();
  const [inquiries, classes] = await Promise.all([
    getInquiriesList(preschoolId),
    supabase.from('class').select('id:class_id, name').eq('preschool_id', preschoolId).eq('is_active', true),
  ]);
  return { inquiries, classes: classes.data || [] };
}

export default async function InquiriesPage({ params }: { params: Promise<{ preschoolIdentifier: string }>}) {
  const { preschoolIdentifier } = await params;

  // 1. Get the layout data, which contains the user's role and IDs
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  // Authorization check
  if (!layoutData || (layoutData.role !== 'admin' && layoutData.role !== 'teacher')) {
    notFound();
  }

  // --- THE FIX IS HERE ---
  // 2. Safely get the staffId from the layout data.
  // This is the ID of the currently logged-in admin/staff member.
  const staffId = layoutData.user?.roleSpecificId;
  
  // 3. Add a hard check. If we can't get a staffId, something is wrong.
  if (!staffId) {
    throw new Error("Could not determine staff ID for the logged-in user.");
  }
  // --- END OF FIX ---

  const preschoolId = layoutData.preschool.id;
  const pageData = await getPageData(preschoolId);

  return (
    <InquiriesClient
      preschoolId={preschoolId}
      preschoolIdentifier={preschoolIdentifier}
      initialInquiries={pageData.inquiries}
      availableClasses={pageData.classes}
      staffId={staffId} // 4. Pass the verified staffId as a prop. This resolves the TypeScript error.
    />
  );
}