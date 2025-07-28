"use server";

import { createClient } from "@/lib/supabase/server";

/**
 * Marks a list of notification IDs as "read" for the authenticated user.
 * Inserts into `user_dismissed_notifications` table using upsert.
 * 
 * @param notificationIds Array of notification UUIDs to mark as read
 * @returns Success flag
 */
export async function markNotificationsAsReadAction(
  notificationIds: string[]
): Promise<{ success: boolean }> {
  if (!notificationIds.length) return { success: false };

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (!user || authError) {
    console.error("Auth error:", authError?.message);
    return { success: false };
  }

  const payload = notificationIds.map((id) => ({
    user_id: user.id,
    notification_id: id,
  }));

  try {
    const { error } = await supabase
      .from("user_dismissed_notifications")
      .upsert(payload, { onConflict: "user_id,notification_id" });

    if (error) throw error;

    return { success: true };
  } catch (err) {
    const error = err as Error;
    console.error("Failed to mark notifications as read:", error.message);
    return { success: false };
  }
}
