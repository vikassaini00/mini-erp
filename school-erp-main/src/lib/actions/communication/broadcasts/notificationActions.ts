"use server";

import { createClient } from "@/lib/supabase/server";

// Define the shape of a single notification object for the UI
export interface NotificationItem {
  id: string; // The notification_id from the table
  title: string;
  message: string;
  link_to: string | null;
  created_at: string;
  is_read: boolean;
  type: string;
}

/**
 * Fetches all notifications where the current user is a recipient.
 * It's designed to be called by the NotificationBell client component.
 * @returns A promise that resolves to a list of notification items.
 */
export async function fetchUserNotificationsAction(): Promise<NotificationItem[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('id, title, message, link_to, created_at, is_read, type')
      .contains('recipient_user_ids', [user.id])
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) throw error;

    return data || [];

  } catch (e: unknown) {
    if (e instanceof Error) {
      console.error("Error fetching user notifications:", e.message);
    } else {
      console.error("Unknown error fetching user notifications:", e);
    }
    return [];
  }
}

/**
 * Marks all of a user's unread notifications as read.
 * This would be called when the user opens the notification modal.
 */
export async function markNotificationsAsReadAction(): Promise<{ success: boolean }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false };

  const { error } = await supabase
    .from('user_notifications') // should be a proper read-status tracking table
    .update({ is_read: true })
    .eq('user_id', user.id)
    .eq('is_read', false);

  if (error) {
    console.error("Error marking notifications as read:", error);
    return { success: false };
  }

  return { success: true };
}
