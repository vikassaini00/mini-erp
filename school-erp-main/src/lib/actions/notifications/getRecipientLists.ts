"use server";

import { createClient } from "@/lib/supabase/server";
// Import the specific, correct types from your central communication types file.
import type { RecipientData } from "@/lib/types/communication";

/**
 * Fetches lists of potential recipients (parents and staff) for the admin
 * to target in a new notification. This function is designed to populate the "To:"
 * field in the communication center.
 *
 * @param preschoolId - The UUID of the preschool for which to fetch recipients.
 * @returns An object containing arrays of parent and staff recipients.
 */
export async function getRecipientLists(preschoolId: string): Promise<RecipientData> {
  const supabase = await createClient();

  // Fetch parents and staff in parallel for better performance.
  const [parentRes, staffRes] = await Promise.all([
    // Query 1: Fetch all parents at the preschool who have a linked authentication account.
    supabase
      .from('parent')
      .select('auth_user_id, first_name, last_name')
      .eq('preschool_id', preschoolId)
      .not('auth_user_id', 'is', null), // Crucial filter: only gets parents who can receive notifications.

    // Query 2: Fetch all *active* staff at the preschool who have a linked authentication account.
    supabase
      .from('staff')
      .select('auth_user_id, first_name, last_name, role')
      .eq('preschool_id', preschoolId)
      .eq('is_active', true)
      .not('auth_user_id', 'is', null) // Crucial filter: only gets staff who can receive notifications.
  ]);

  // Error handling: Log errors but return empty arrays to prevent the UI from crashing.
  if (parentRes.error) {
      console.error("Error fetching parent recipients:", parentRes.error.message);
  }
  if (staffRes.error) {
      console.error("Error fetching staff recipients:", staffRes.error.message);
  }

  // Map the raw database data to the clean `RecipientData` shape.
  return {
    parents: (parentRes.data || []).map(p => ({
      // Use the `auth_user_id` as the unique identifier for targeting.
      id: p.auth_user_id!, 
      name: `${p.first_name || ''} ${p.last_name || ''}`.trim(),
    })),
    staff: (staffRes.data || []).map(s => ({
      // Use the `auth_user_id` as the unique identifier for targeting.
      id: s.auth_user_id!, 
      name: `${s.first_name || ''} ${s.last_name || ''}`.trim(),
      role: s.role,
    })),
  };
}