"use server";

import { createClient } from "@/lib/supabase/server";
import type { ParentLayoutData, ChildInfoForLayout } from "@/lib/types/parentTypes";

// Supabase result types
interface ParentRow {
  parent_id: string;
  first_name: string;
  last_name: string;
  profile_image_url: string | null;
  preschool_id: string;
  preschool: {
    name: string;
  };
}

interface StudentRow {
  student_id: string;
  first_name: string;
  last_name: string;
  profile_image_url: string | null;
}

interface StudentLinkRow {
  student: StudentRow[]; // <-- Supabase is returning this as an array
}

export async function getParentLayoutData(
  preschoolIdentifier: string,
  parentAuthUserId: string
): Promise<ParentLayoutData | null> {
  const supabase = await createClient();

  // 1. Fetch parent details
  const { data: parentData, error: parentError } = await supabase
    .from("parent")
    .select("parent_id, first_name, last_name, profile_image_url, preschool_id, preschool(name)")
    .eq("auth_user_id", parentAuthUserId)
    .eq("preschool_id", preschoolIdentifier)
    .single<ParentRow>();

  if (parentError || !parentData) {
    console.error(`[PARENT_LAYOUT_ACTION] Parent not found for user ${parentAuthUserId}:`, parentError);
    return null;
  }

  // 2. Fetch linked students
  const { data: studentLinks, error: linksError } = await supabase
    .from("student_parent")
    .select("student:student_id (student_id, first_name, last_name, profile_image_url)")
    .eq("parent_id", parentData.parent_id);

  if (linksError || !studentLinks) {
    console.error("Error fetching student links:", linksError);
    return null;
  }

  // 3. Flatten array of arrays if Supabase returned student[] as array
  const childrenInfo: ChildInfoForLayout[] = studentLinks
    .flatMap((link: StudentLinkRow) => link.student)
    .filter((student): student is StudentRow => student !== null && student !== undefined);

  // 4. Return formatted layout data
  return {
    parentId: parentData.parent_id,
    parentFirstName: parentData.first_name,
    parentLastName: parentData.last_name,
    parentProfileImageUrl: parentData.profile_image_url,
    preschoolId: parentData.preschool_id,
    preschoolName: parentData.preschool.name,
    childrenInfo,
  };
}
