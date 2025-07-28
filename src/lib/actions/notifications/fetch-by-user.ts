"use server";

import { createClient } from "@/lib/supabase/server";

// This interface is for the final, clean data we return
export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  link_to: string | null;
  created_at: string;
  is_read: boolean;
  type: string;
}

// This interface represents the raw, nested data from the Supabase query
interface RawNotification {
  id: string;
  title: string;
  message: string;
  link_to: string | null;
  created_at: string;
  type: string;
  user_dismissed_notifications: { user_id: string }[];
}

export async function fetchUserNotificationsByIdAndRole(
  userId: string,
  userRole: string
): Promise<NotificationItem[]> {
  const supabase = await createClient();

  // ✅ THE FIX IS HERE:
  // We now use the `@>` operator, which is the correct way to query
  // if a JSONB array contains a specific value.
  // The values must be wrapped in double quotes to be valid JSON strings.
  const { data, error } = await supabase
    .from("notifications")
    .select(`
      id, title, message, link_to, created_at, type,
      user_dismissed_notifications ( user_id )
    `)
    .eq('user_dismissed_notifications.user_id', userId)
    .or(
      `recipient_user_ids.cs.["${userId}"],` +  // Use `.cs.` for contains in JSONB array
      `recipient_roles.cs.["${userRole}"]`      // Wrap the role in quotes to make it a valid JSON string
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching notifications:", error.message, error.details);
    return [];
  }
  
  if (!data) {
    return [];
  }

  // The mapping logic remains the same
  const notifications = (data as RawNotification[]).map((n) => ({
    id: n.id,
    title: n.title,
    message: n.message,
    link_to: n.link_to,
    created_at: n.created_at,
    type: n.type,
    is_read: n.user_dismissed_notifications.length > 0,
  }));

  return notifications;
}