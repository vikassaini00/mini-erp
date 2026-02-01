"use server";

import { createClient } from "@/lib/supabase/server";
import type { ParentLayoutData, ChildInfoForLayout } from "@/lib/types/parentDashboardTypes";

type RawParentData = {
  parent_id: string;
  first_name: string;
  last_name: string;
  profile_image_url: string | null;
  preschool_id: string;
  preschool: { name: string; logo_url?: string | null }[] | { name: string; logo_url?: string | null } | null;
};

type StudentLink = {
  student: ChildInfoForLayout;
};

export async function getParentLayoutData(
  preschoolId: string,
  parentAuthUserId: string
): Promise<ParentLayoutData | null> {
  const supabase = await createClient();

  // Fetch parent basic + preschool name
  const { data: parentData, error: parentError } = await supabase
    .from("parent")
    .select("parent_id, first_name, last_name, profile_image_url, preschool_id, preschool!inner(name, logo_url)")
    .eq("auth_user_id", parentAuthUserId)
    .eq("preschool_id", preschoolId)
    .single<RawParentData>();

  if (!parentData || parentError) {
    console.warn(`[UNAUTHORIZED ACCESS] No parent found for user ${parentAuthUserId} in preschool ${preschoolId}`);
    return null;
  }

  // Fetch children of this parent
  const { data: studentLinks, error: childError } = await supabase
    .from("student_parent")
    .select("student:student_id!inner(student_id, first_name, last_name, profile_image_url)")
    .eq("parent_id", parentData.parent_id)
    .returns<StudentLink[]>();

  if (!studentLinks || childError) {
    console.error("[getParentLayoutData] Error fetching children:", childError);
    return null;
  }

  const childrenInfo: ChildInfoForLayout[] = studentLinks.map((link) => link.student);

  return {
    parentId: parentData.parent_id,
    parentFirstName: parentData.first_name,
    parentLastName: parentData.last_name,
    parentProfileImageUrl: parentData.profile_image_url ?? null,
    preschoolId: parentData.preschool_id,
    preschoolName: Array.isArray(parentData.preschool)
      ? parentData.preschool[0]?.name ?? "Preschool"
      : parentData.preschool?.name ?? "Preschool",
    childrenInfo,
    logo_url: Array.isArray(parentData.preschool)
  ? parentData.preschool[0]?.logo_url ?? null
  : parentData.preschool?.logo_url ?? null,

  };
}
