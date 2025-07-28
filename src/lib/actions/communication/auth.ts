// === communication/auth.ts ===
import type { SupabaseClient } from "@supabase/supabase-js";

export type UserIdentity = {
  type: "staff" | "parent";
  id: string;
  userId: string;
};

export async function getAuthenticatedUserIdentity(supabase: SupabaseClient): Promise<UserIdentity> {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) throw new Error("Not authenticated.");

  const { data: staff } = await supabase.from("staff").select("staff_id").eq("user_id", user.id).single();
  if (staff) return { type: "staff", id: staff.staff_id, userId: user.id };

  const { data: parent } = await supabase.from("parent").select("parent_id").eq("user_id", user.id).single();
  if (parent) return { type: "parent", id: parent.parent_id, userId: user.id };

  throw new Error("User profile not found.");
}