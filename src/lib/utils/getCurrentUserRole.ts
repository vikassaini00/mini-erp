// src/lib/utils/getCurrentUserRole.ts
import { createClient } from "@/lib/supabase/component";

export async function getCurrentUserRole() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const authUserId = session?.user?.id;
  if (!authUserId) return null;

  const { data: staff } = await supabase
    .from("staff")
    .select("staff_id, preschool_id")
    .eq("auth_user_id", authUserId)
    .maybeSingle();

  if (staff) return { type: "staff", id: staff.staff_id, preschoolId: staff.preschool_id };

  const { data: parent } = await supabase
    .from("parent")
    .select("parent_id, preschool_id")
    .eq("auth_user_id", authUserId)
    .maybeSingle();

  if (parent) return { type: "parent", id: parent.parent_id, preschoolId: parent.preschool_id };

  return null;
}
