"use server";

import { supabaseAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
/**
 * Get staff profile by Supabase auth user ID.
 */
// src/lib/actions/shared/fetchProfile.ts


export async function getStaffProfileByAuthUserId(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("staff")
    .select("*")
    .eq("auth_user_id", userId)
    .single();

  if (error) {
    console.error("[getStaffProfileByAuthUserId] Error:", error.message);
    return null;
  }

  return data;
}

export async function fetchParentProfile(authUserId: string, preschoolIdentifier: string) {
  const supabase = await createClient();

  const { data: parent, error } = await supabase
    .from("parent")
    .select(`
      parent_id,
      first_name,
      last_name,
      email,
      phone_number,
      profile_image_url,
      preschool:preschool_id(identifier, name)
    `)
    .eq("auth_user_id", authUserId)
    .eq("preschool.identifier", preschoolIdentifier)
    .maybeSingle();

  if (error || !parent) {
    console.error("[fetchParentProfile] Failed to fetch profile", error);
    return null;
  }

  return parent;
}