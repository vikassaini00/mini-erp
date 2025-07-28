import type { SupabaseClient } from "@supabase/supabase-js";
// This import now correctly includes the 'authUserId' property in the type.
import type { UserIdentity } from "@/lib/types/communication";

export async function getAuthenticatedUserIdentity(supabase: SupabaseClient): Promise<UserIdentity> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("User not authenticated. No session found.");
  }

  // Check if the user is in the 'staff' table
  const { data: staff } = await supabase.from('staff')
    .select('staff_id')
    .eq('auth_user_id', user.id)
    .single();

  if (staff) {
    // This object now correctly matches the UserIdentity type
    return { 
      role: 'staff', 
      id: staff.staff_id, 
      authUserId: user.id 
    };
  }

  // Check if the user is in the 'parent' table
  const { data: parent } = await supabase.from('parent')
    .select('parent_id')
    .eq('auth_user_id', user.id)
    .single();

  if (parent) {
    // This object now correctly matches the UserIdentity type
    return { 
      role: 'parent', 
      id: parent.parent_id, 
      authUserId: user.id 
    };
  }
  
  // If the user exists in auth but not in staff or parent tables
  throw new Error("Authenticated user profile not found in staff or parent tables.");
}

export function isValidUUID(uuid: string | null | undefined): boolean {
  return !!uuid && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
}