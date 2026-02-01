"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Tables } from "@/lib/types/database.types";
import type {
  AdminParentProfileData,
  UpdateParentProfileState,
} from "@/lib/types/parentTypes";
import type {
  ParentLayoutData,
  ChildInfoForLayout,
} from "@/lib/types/parentDashboardTypes";

// -----------------------------
// 1. Fetch paginated parent list
// -----------------------------

type RawStudentParentLink = {
  student: {
    first_name: string;
    last_name: string;
  };
};

type RawParentListItem = {
  parent_id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone_number: string | null;
  is_active: boolean;
  student_parent_link: RawStudentParentLink[];
};

export async function fetchParentsListAction(params: {
  preschoolId: string;
  query?: string;
  status?: "active" | "inactive" | "all";
  page?: number;
  limit?: number;
}) {
  const supabase = await createClient();

  let queryBuilder = supabase
    .from("parent")
    .select(
      `
      parent_id,
      first_name,
      last_name,
      email,
      phone_number,
      is_active,
      student_parent_link:student_parent_link!inner (
        student:student_id (
          first_name,
          last_name
        )
      )
    `,
      { count: "exact" }
    )
    .eq("preschool_id", params.preschoolId)
    .order("created_at", { ascending: false })
    .range(
      (params.page! - 1) * params.limit!,
      params.page! * params.limit! - 1
    );

  if (params.status && params.status !== "all") {
    queryBuilder = queryBuilder.eq("is_active", params.status === "active");
  }

  if (params.query) {
    queryBuilder = queryBuilder.ilike("first_name", `%${params.query}%`);
  }

  const { data, count, error } = await queryBuilder.returns<RawParentListItem[]>();

  if (error || !data) {
    return { parents: [], totalCount: 0, error: error?.message ?? "Error" };
  }

  const parents = data.map((p) => ({
    parent_id: p.parent_id,
    first_name: p.first_name,
    last_name: p.last_name,
    email: p.email,
    phone_number: p.phone_number,
    is_active: p.is_active,
    children:
      p.student_parent_link?.map(
        // ✅ FIX: Explicitly type 'link' to resolve the implicit any error.
        (link) => {
          if (!link.student) return "N/A";
          return `${link.student.first_name} ${link.student.last_name}`
         } 
      )|| [],
  }));

  return { parents, totalCount: count || 0, error: null };
}

// ---------------------------------------------
// 2. Fetch single parent's profile (admin view)
// ---------------------------------------------

type RawStudentLink = {
  student: {
    student_id: string;
    first_name: string;
    last_name: string;
    class: {
      name: string | null;
    } | null;
  };
};

type RawAdminParentData = Omit<AdminParentProfileData, "children"> & {
  children: RawStudentLink[];
};

export async function getAdminParentProfileById(
  preschoolId: string,
  parentId: string
): Promise<AdminParentProfileData | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("parent")
    .select(`
      parent_id,
      preschool_id,
      first_name,
      last_name,
      email,
      phone_number,
      occupation,
      organization,
      address,
      is_active,
      profile_image_url,
      children:student_parent(
        student:student_id(
          student_id,
          first_name,
          last_name,
          class:class_id(name)
        )
      )
    `)
    .eq("preschool_id", preschoolId)
    .eq("parent_id", parentId)
    .single<RawAdminParentData>();

  if (!data || error) {
    console.error("Error fetching parent profile:", error);
    return null;
  }

  const children = (data.children || []).map((c) => ({
    student_id: c.student.student_id,
    name: `${c.student.first_name} ${c.student.last_name}`,
    class_name: c.student.class?.name || "N/A",
  }));

  return {
    ...data,
    children,
  };
}

// --------------------------------------
// 3. Update Parent Profile (Admin Panel)
// --------------------------------------

export async function updateParentProfileAction(
  formData: FormData
): Promise<UpdateParentProfileState> {
  const supabase = await createClient();

  const parentId = formData.get("parent_id") as string;

  const { error } = await supabase
    .from("parent")
    .update({
      first_name: formData.get("first_name"),
      last_name: formData.get("last_name"),
      email: formData.get("email"),
      phone_number: formData.get("phone_number"),
      occupation: formData.get("occupation"),
      is_active: formData.get("is_active") === "on",
    })
    .eq("parent_id", parentId);

  if (error) {
    return { success: false, message: `Update failed: ${error.message}` };
  }

  revalidatePath(`/admin/parents/${parentId}/profile`);
  return { success: true, message: "Parent profile updated." };
}

// ---------------------------------------------
// 4. Load parent dashboard layout (Parent View)
// ---------------------------------------------

type RawParentWithPreschool = {
  parent_id: string;
  first_name: string;
  last_name: string;
  preschool_id: string;
  profile_image_url: string | null;
  preschool: { name: string }[] | { name: string } | null;
};

type StudentLink = {
  student: ChildInfoForLayout;
};

export async function getParentLayoutData(
  preschoolId: string,
  parentAuthUserId: string
): Promise<ParentLayoutData | null> {
  const supabase = await createClient();

  const { data: parentData, error: parentError } = await supabase
    .from("parent")
    .select(
      "parent_id, first_name, last_name, profile_image_url, preschool_id, preschool!inner(name)"
    )
    .eq("user_id", parentAuthUserId)
    .eq("preschool_id", preschoolId)
    .single<RawParentWithPreschool>();

  if (!parentData || parentError) {
    console.error("[getParentLayoutData] Error or no data:", parentError);
    return null;
  }

  const { data: studentLinks, error: childError } = await supabase
    .from("student_parent")
    .select(
      "student:student_id!inner(student_id, first_name, last_name, profile_image_url)"
    )
    .eq("parent_id", parentData.parent_id)
    .returns<StudentLink[]>();

  if (!studentLinks || childError) {
    console.error("[getParentLayoutData] Error fetching children:", childError);
    return null;
  }

  const childrenInfo: ChildInfoForLayout[] = studentLinks.map(
    (link) => link.student
  );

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
  };
}
