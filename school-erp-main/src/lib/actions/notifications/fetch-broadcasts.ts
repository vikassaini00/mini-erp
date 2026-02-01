// Path: src/lib/actions/notifications/fetch-broadcasts.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import type { BroadcastNotificationItem } from "@/lib/types/communication"; // Import our new type

/**
 * Fetches all notifications specifically related to new broadcasts for a preschool.
 * @param preschoolId The ID of the preschool.
 * @returns A promise that resolves to an array of broadcast notification items.
 */
export async function fetchBroadcastNotificationsAction(
  preschoolId: string
): Promise<BroadcastNotificationItem[]> {
  if (!preschoolId) {
    console.error("fetchBroadcastNotificationsAction: preschoolId is required.");
    return [];
  }

  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('id, title, message, created_at, link_to')
      .eq('preschool_id', preschoolId)
      .eq('type', 'new_broadcast')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data || [];
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : "Unknown error";
    console.error("Error fetching broadcast notifications:", errorMessage);
    return [];
  }
}
