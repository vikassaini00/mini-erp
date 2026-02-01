"use server";

import { createClient } from "@/lib/supabase/server";

// Structured shape expected by admin dashboard layout
export interface AdminLayoutData {
  user: {
    id: string; // Auth user's UUID
    firstName: string;
    lastName: string;
    profileImageUrl?: string | null;
  };
  preschool: {
    id: string; // Preschool UUID
    name: string;
  };
}

// Shape of Supabase staff query response
type StaffWithPreschool = {
  staff_id: string;
  first_name: string;
  last_name: string;
  role: string;
  profile_image_url: string | null;
  preschool:
    | { preschool_id: string; name: string }
    | { preschool_id: string; name: string }[];
};

/**
 * Fetch layout data for admin dashboards (SaaS multi-tenant safe).
 * 
 * @param preschoolId - UUID of the preschool
 * @param userId - Authenticated user's UUID
 * @returns Structured layout data or null if not authorized
 */
export async function getSharedLayoutData(
  preschoolId: string,
  userId: string
): Promise<AdminLayoutData | null> {
  const supabase = await createClient();

  // Fetch staff profile with preschool join
  const { data: staffData, error: staffError } = await supabase
    .from("staff")
    .select(`
      staff_id,
      first_name,
      last_name,
      role,
      profile_image_url,
      preschool:preschool!inner (
        preschool_id,
        name
      )
    `)
    .eq("user_id", userId)
    .eq("preschool_id", preschoolId)
    .eq("role", "admin")
    .eq("is_active", true)
    .maybeSingle<StaffWithPreschool>();

  if (staffError || !staffData) {
    console.error(
      `Admin layout query failed for user ${userId}:`,
      staffError?.message || "No matching admin staff record found"
    );
    return null;
  }

  // Normalize nested preschool result
  const preschool = Array.isArray(staffData.preschool)
    ? staffData.preschool[0]
    : staffData.preschool;

  if (!preschool) {
    console.error("Preschool info missing in staff record");
    return null;
  }

  // Return structured layout data
  return {
    user: {
      id: userId,
      firstName: staffData.first_name,
      lastName: staffData.last_name,
      profileImageUrl: staffData.profile_image_url,
    },
    preschool: {
      id: preschool.preschool_id,
      name: preschool.name,
    },
  };
}
